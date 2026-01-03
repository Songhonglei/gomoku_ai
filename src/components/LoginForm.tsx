import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Lock, X } from 'lucide-react'
import Modal from './ui/Modal'
import { useTranslation } from 'react-i18next'

interface LoginFormProps {
  onToggle: () => void
  onSuccess?: () => void
}

export default function LoginForm({ onToggle, onSuccess }: LoginFormProps) {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorOpen, setErrorOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  
  // Reset Password State
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [captchaCode, setCaptchaCode] = useState('')
  const [captchaInput, setCaptchaInput] = useState('')
  
  const resetPassword = useAuthStore((s) => s.resetPassword)
  const login = useAuthStore((state) => state.login)

  const refreshCaptcha = () => {
    const code = Math.random().toString(36).slice(2, 7).toUpperCase()
    setCaptchaCode(code)
    setCaptchaInput('')
  }

  useEffect(() => {
    if (resetModalOpen) {
      refreshCaptcha()
      setResetEmail(email) // Pre-fill email if available
    }
  }, [resetModalOpen, email])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      await login(email, password)
      if (onSuccess) onSuccess()
    } catch (error: unknown) {
      let msg = t('auth.loginFailed')
      const raw = (error as { message?: string })?.message || ''
      if (raw.includes('Invalid login credentials')) {
        msg = t('auth.invalidCredentials')
      } else if (raw.includes('Email not confirmed')) {
        msg = t('auth.emailNotConfirmed')
      } else if (raw.includes('rate limit')) {
        msg = t('auth.rateLimit')
      }
      setErrorMessage(msg)
      setErrorOpen(true)
    } finally {
      setIsLoading(false)
    }
  }

  const handleResetPassword = async () => {
    if (!resetEmail) {
      setErrorMessage(t('auth.fillEmail'))
      setErrorOpen(true)
      return
    }
    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setErrorMessage(t('auth.captchaInvalid'))
      setErrorOpen(true)
      refreshCaptcha()
      return
    }
    try {
      await resetPassword(resetEmail)
      setErrorMessage(t('auth.resetSent'))
      setErrorOpen(true)
      setResetModalOpen(false)
    } catch {
      setErrorMessage(t('auth.resetFailed'))
      setErrorOpen(true)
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

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-5 w-5 text-amber-600" />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500"
              placeholder={t('auth.emailPlaceholder')}
              required
            />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-amber-600" />
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500"
              placeholder={t('auth.passwordPlaceholder')}
              required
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
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full p-2 border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
                      placeholder={t('auth.emailPlaceholder')}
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
                      onChange={(e) => setCaptchaInput(e.target.value)}
                      className="w-full p-2 border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
                      placeholder={t('auth.captchaPlaceholder')}
                    />
                  </div>

                  <button
                    onClick={handleResetPassword}
                    className="w-full bg-amber-600 text-white py-2 rounded-lg font-semibold hover:bg-amber-700 transition-colors"
                  >
                    {t('auth.sendReset')}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Modal open={errorOpen} title={t('common.tip')} message={errorMessage} onClose={() => setErrorOpen(false)} />
    </motion.div>
  )
}
