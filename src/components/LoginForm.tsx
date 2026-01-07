import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Lock, X, Eye, EyeOff } from 'lucide-react'
import Modal from './ui/Modal'
import Toast from './ui/Toast'
import { useTranslation } from 'react-i18next'

interface LoginFormProps {
  onToggle: () => void
  onSuccess?: () => void
}

export default function LoginForm({ onToggle, onSuccess }: LoginFormProps) {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [successModalOpen, setSuccessModalOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Reset Password State
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [captchaCode, setCaptchaCode] = useState('')
  const [captchaInput, setCaptchaInput] = useState('')
  const [resetEmailError, setResetEmailError] = useState('')
  const [captchaError, setCaptchaError] = useState('')
  const [isResetLoading, setIsResetLoading] = useState(false)
  
  const resetPassword = useAuthStore((s) => s.resetPassword)
  const login = useAuthStore((state) => state.login)

  const isValidEmail = (email: string) => {
    const value = email.trim()
    if (!value) return false
    for (let i = 0; i < value.length; i++) {
      if (value.charCodeAt(i) > 127) return false
    }
    if (value.length > 254) return false
    if (value.includes('..')) return false

    const parts = value.split('@')
    if (parts.length !== 2) return false
    const [local, domain] = parts
    if (!local || !domain) return false
    if (local.startsWith('.') || local.endsWith('.')) return false

    const localOk = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)
    const domainOk = /^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(domain)
    return localOk && domainOk
  }

  const refreshCaptcha = () => {
    const code = Math.random().toString(36).slice(2, 7).toUpperCase()
    setCaptchaCode(code)
    setCaptchaInput('')
    setCaptchaError('')
  }

  useEffect(() => {
    if (resetModalOpen) {
      refreshCaptcha()
      setResetEmail(email) // Pre-fill email if available
      setResetEmailError('')
      setCaptchaError('')
      setIsResetLoading(false)
    }
  }, [resetModalOpen, email])

  // Handle Esc key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && resetModalOpen) {
        setResetModalOpen(false)
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [resetModalOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return
    setEmailError('')
    setPasswordError('')

    const emailValue = email.trim()
    if (!emailValue) {
      setEmailError(t('auth.emailRequired', '请输入邮箱'))
      return
    }
    if (!isValidEmail(emailValue)) {
      setEmailError(t('auth.invalidEmail', '请输入有效的邮箱地址'))
      return
    }
    if (!password) {
      setPasswordError(t('auth.passwordRequired', '请输入密码'))
      return
    }

    setIsLoading(true)

    try {
      await login(emailValue, password)
      if (onSuccess) onSuccess()
    } catch (error: unknown) {
      let msg = t('auth.invalidCredentials', '邮箱或密码错误')
      const raw = ((error as { message?: string })?.message || '').toLowerCase()

      // Only show specific errors for rate limiting (security-relevant)
      if (raw.includes('rate limit')) {
        msg = t('auth.rateLimit', '请求过于频繁，请稍后再试')
      }

      setPasswordError(msg)
    } finally {
      setIsLoading(false)
    }
  }

  const handleResetPassword = async () => {
    if (isResetLoading) return
    setResetEmailError('')
    setCaptchaError('')

    const emailValue = resetEmail.trim()
    if (!emailValue) {
      setResetEmailError(t('auth.emailRequired', '请输入邮箱'))
      return
    }
    if (!isValidEmail(emailValue)) {
      setResetEmailError(t('auth.invalidEmail', '请输入有效的邮箱地址'))
      return
    }
    if (!captchaInput.trim()) {
      setCaptchaError(t('auth.captchaRequired', '请输入验证码'))
      return
    }
    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setCaptchaError(t('auth.captchaInvalid'))
      setTimeout(() => {
        refreshCaptcha()
      }, 1500)
      return
    }
    try {
      setIsResetLoading(true)
      await resetPassword(emailValue)
      setResetModalOpen(false)
      setSuccessMessage(t('auth.resetSent'))
      setSuccessModalOpen(true)
    } catch (error: unknown) {
      setResetEmailError(t('auth.resetFailed'))
    } finally {
      setIsResetLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-md mx-auto"
    >
      <div className="bg-gradient-to-br from-amber-50 to-orange-100 p-8 rounded-2xl shadow-2xl border-2 border-amber-200">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-amber-900 mb-2">{t('auth.loginTitle')}</h2>
          <p className="text-amber-700">{t('auth.loginSubtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-5 w-5 text-amber-600" />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                const next = e.target.value
                setEmail(next)
                if (emailError) setEmailError('')
              }}
              onBlur={(e) => {
                const next = e.target.value
                if (next && !isValidEmail(next)) {
                  setEmailError(t('auth.invalidEmail', '请输入有效的邮箱地址'))
                }
              }}
              className={`w-full pl-10 pr-4 py-3 border-2 ${emailError ? 'border-red-400' : 'border-amber-200'} rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500`}
              placeholder={t('auth.emailPlaceholder')}
              autoComplete="email"
              autoFocus
              required
              aria-label={t('auth.email', '邮箱')}
              aria-invalid={!!emailError}
              aria-describedby={emailError ? 'login-email-error' : undefined}
            />
            <Toast
              open={!!emailError}
              message={emailError}
              type="error"
              duration={0}
              placement="inline"
              containerClassName="mt-2"
              onClose={() => setEmailError('')}
            />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-amber-600" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                const next = e.target.value
                setPassword(next)
                if (passwordError && next) setPasswordError('')
              }}
              className={`w-full pl-10 pr-12 py-3 border-2 ${passwordError ? 'border-red-400' : 'border-amber-200'} rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500`}
              placeholder={t('auth.passwordPlaceholder')}
              autoComplete="current-password"
              required
              aria-label={t('auth.password', '密码')}
              aria-invalid={!!passwordError}
              aria-describedby={passwordError ? 'login-password-error' : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-amber-600 hover:text-amber-800"
              aria-label={showPassword ? t('auth.hidePassword', '隐藏密码') : t('auth.showPassword', '显示密码')}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
            <Toast
              open={!!passwordError}
              message={passwordError}
              type="error"
              duration={0}
              placement="inline"
              containerClassName="mt-2"
              onClose={() => setPasswordError('')}
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="text-sm text-amber-700 hover:text-amber-900 font-semibold underline"
            >
              {t('auth.forgotPassword')}
            </button>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-amber-600 to-orange-600 text-white py-3 px-6 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50"
          >
            {isLoading ? t('auth.loggingIn') : t('auth.login')}
          </motion.button>
        </form>

        <div className="text-center mt-6">
          <p className="text-amber-700">
            {t('auth.noAccount')}
            <button
              onClick={onToggle}
              className="text-amber-600 hover:text-amber-800 font-semibold ml-1 underline"
            >
              {t('auth.goRegister')}
            </button>
          </p>
        </div>
      </div>

      {/* Reset Password Modal */}
      <AnimatePresence>
        {resetModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-sm rounded-2xl shadow-xl overflow-hidden border-2 border-amber-200"
            >
              <div className="p-6 bg-gradient-to-br from-amber-50 to-orange-50">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-amber-900">{t('auth.resetPassword')}</h3>
                  <button 
                    onClick={() => setResetModalOpen(false)}
                    className="text-amber-500 hover:text-amber-700 transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-amber-800 mb-1">{t('auth.email')}</label>
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => {
                        const next = e.target.value
                        setResetEmail(next)
                        if (resetEmailError) setResetEmailError('')
                      }}
                      onBlur={(e) => {
                        const next = e.target.value
                        if (next && !isValidEmail(next)) {
                          setResetEmailError(t('auth.invalidEmail', '请输入有效的邮箱地址'))
                        }
                      }}
                      className={`w-full p-2 border ${resetEmailError ? 'border-red-400' : 'border-amber-300'} rounded-lg focus:ring-2 focus:ring-amber-500 outline-none`}
                      placeholder={t('auth.emailPlaceholder')}
                      aria-label={t('auth.email', '邮箱')}
                    />
                    <Toast
                      open={!!resetEmailError}
                      message={resetEmailError}
                      type="error"
                      duration={0}
                      placement="inline"
                      containerClassName="mt-2"
                      onClose={() => setResetEmailError('')}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-amber-800 mb-1">
                      {t('auth.captchaLabel')}
                      <span 
                        className="ml-2 px-2 py-0.5 bg-amber-200 text-amber-900 font-mono font-bold tracking-widest rounded cursor-pointer select-none"
                        onClick={refreshCaptcha}
                        title="Click to refresh"
                      >
                        {captchaCode}
                      </span>
                    </label>
                    <input
                      type="text"
                      value={captchaInput}
                      onChange={(e) => {
                        const next = e.target.value
                        setCaptchaInput(next)
                        if (captchaError && next.trim()) setCaptchaError('')
                      }}
                      className={`w-full p-2 border ${captchaError ? 'border-red-400' : 'border-amber-300'} rounded-lg focus:ring-2 focus:ring-amber-500 outline-none`}
                      placeholder={t('auth.captchaPlaceholder')}
                      aria-label={t('auth.captchaLabel', '验证码')}
                    />
                    <Toast
                      open={!!captchaError}
                      message={captchaError}
                      type="error"
                      duration={0}
                      placement="inline"
                      containerClassName="mt-2"
                      onClose={() => setCaptchaError('')}
                    />
                  </div>

                  <button
                    onClick={handleResetPassword}
                    disabled={isResetLoading}
                    className="w-full bg-amber-600 text-white py-2 rounded-lg font-semibold hover:bg-amber-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isResetLoading ? t('auth.sending', '发送中...') : t('auth.sendReset')}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Modal
        open={successModalOpen}
        title={t('common.tip')}
        message={successMessage}
        onClose={() => setSuccessModalOpen(false)}
      />
    </motion.div>
  )
}
