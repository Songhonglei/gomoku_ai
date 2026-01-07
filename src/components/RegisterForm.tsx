import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'
import { motion } from 'framer-motion'
import { User, Lock, Mail, KeyRound, Eye, EyeOff } from 'lucide-react'
import Modal from './ui/Modal'
import Toast from './ui/Toast'

interface RegisterFormProps {
  onToggle: () => void
}

export default function RegisterForm({ onToggle }: RegisterFormProps) {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [username, setUsername] = useState('')
  const [otp, setOtp] = useState('')
  const [verificationStep, setVerificationStep] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Inline validation states
  const [usernameError, setUsernameError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [confirmPasswordError, setConfirmPasswordError] = useState('')
  const [otpError, setOtpError] = useState('')
  
  const [isLoading, setIsLoading] = useState(false)
  const [alreadyRegisteredModalOpen, setAlreadyRegisteredModalOpen] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [isResending, setIsResending] = useState(false)
  const register = useAuthStore((state) => state.register)
  const verifyOtp = useAuthStore((state) => state.verifyOtp)
  const resendOtp = useAuthStore((state) => state.resendOtp)

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1)
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [cooldown])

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

  // Inline validation handlers
  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setUsername(value)
    if (value.trim()) setUsernameError('')
  }

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setEmail(value)
    if (emailError) setEmailError('')
  }

  const handleEmailBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value && !isValidEmail(value)) {
      setEmailError(t('auth.invalidEmail', '请输入有效的邮箱地址'))
    }
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setPassword(value)
    if (passwordError) setPasswordError('')
    // Re-validate confirm password if it's already filled
    if (confirmPassword && confirmPasswordError) {
      setConfirmPasswordError('')
    }
  }

  const handlePasswordBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value && value.length < 8) {
      setPasswordError(t('auth.weakPassword', '密码长度至少为8位'))
    }
  }

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setConfirmPassword(value)
    if (confirmPasswordError) setConfirmPasswordError('')
  }

  const handleConfirmPasswordBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value && value !== password) {
      setConfirmPasswordError(t('auth.passwordMismatch', '两次输入的密码不一致'))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return
    setAlreadyRegisteredModalOpen(false)
    setUsernameError('')
    setEmailError('')
    setPasswordError('')
    setConfirmPasswordError('')
    setOtpError('')

    try {
      if (!verificationStep) {
        const usernameValue = username.trim()
        const emailValue = email.trim()

        if (!usernameValue) {
          setUsernameError(t('auth.usernameRequired', '请输入用户名'))
          return
        }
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
        if (password.length < 8) {
          setPasswordError(t('auth.weakPassword', '密码长度至少为8位'))
          return
        }
        if (!confirmPassword) {
          setConfirmPasswordError(t('auth.passwordRequired', '请输入密码'))
          return
        }
        if (password !== confirmPassword) {
          setConfirmPasswordError(t('auth.passwordMismatch'))
          return
        }

        setIsLoading(true)
        const result = await register(emailValue, password, usernameValue)
        if (result && result.needsOtp) {
          setVerificationStep(true)
          setCooldown(60)
        }
      } else {
        const otpValue = otp.trim()
        if (!otpValue) {
          setOtpError(t('auth.otpRequired', '请输入验证码'))
          return
        }
        setIsLoading(true)
        await verifyOtp(email.trim(), otpValue, username.trim())
      }
    } catch (error: unknown) {
      const raw = (error as { message?: string })?.message || ''
      const lowerRaw = raw.toLowerCase()

      // Supabase error messages can vary, check for common patterns
      if (lowerRaw.includes('already registered') ||
          lowerRaw.includes('user already registered') ||
          lowerRaw.includes('email already') ||
          lowerRaw.includes('duplicate')) {
        setAlreadyRegisteredModalOpen(true)
        setEmailError(t('auth.alreadyRegistered'))
      } else if (lowerRaw.includes('weak password')) {
        setPasswordError(t('auth.weakPassword'))
      } else if (lowerRaw.includes('token has expired') || lowerRaw.includes('invalid')) {
        setOtpError(t('auth.captchaInvalid'))
      } else {
        setEmailError(t('auth.registerFailed'))
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleResend = async () => {
    if (cooldown > 0 || isResending) return
    try {
      setOtpError('')
      setIsResending(true)
      await resendOtp(email)
      setCooldown(60)
    } catch {
      setOtpError(t('auth.registerFailed'))
    } finally {
      setIsResending(false)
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
          <h2 className="text-3xl font-bold text-amber-900 mb-2">{t('auth.registerTitle')}</h2>
          <p className="text-amber-700">{t('auth.registerSubtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {!verificationStep ? (
            <>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-amber-600" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={handleUsernameChange}
                  className={`w-full pl-10 pr-4 py-3 border-2 ${usernameError ? 'border-red-400' : 'border-amber-200'} rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500`}
                  placeholder={t('auth.usernamePlaceholder')}
                  autoComplete="username"
                  autoFocus
                  required
                  aria-label={t('auth.username', '用户名')}
                  aria-invalid={!!usernameError}
                  aria-describedby={usernameError ? 'username-error' : undefined}
                />
                <Toast
                  open={!!usernameError}
                  message={usernameError}
                  type="error"
                  duration={0}
                  placement="inline"
                  containerClassName="mt-2"
                  onClose={() => setUsernameError('')}
                />
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-amber-600" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  onBlur={handleEmailBlur}
                  className={`w-full pl-10 pr-4 py-3 border-2 ${emailError ? 'border-red-400' : 'border-amber-200'} rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500`}
                  placeholder={t('auth.emailPlaceholder')}
                  autoComplete="email"
                  required
                  aria-label={t('auth.email', '邮箱')}
                  aria-invalid={!!emailError}
                  aria-describedby={emailError ? "email-error" : undefined}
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

              <div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-amber-600" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={handlePasswordChange}
                    onBlur={handlePasswordBlur}
                    className={`w-full pl-10 pr-12 py-3 border-2 ${passwordError ? 'border-red-400' : 'border-amber-200'} rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500`}
                    placeholder={t('auth.passwordPlaceholder')}
                    autoComplete="new-password"
                    required
                    aria-label={t('auth.password', '密码')}
                    aria-invalid={!!passwordError}
                    aria-describedby={passwordError ? "password-error" : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-amber-600 hover:text-amber-800"
                    aria-label={showPassword ? t('auth.hidePassword', '隐藏密码') : t('auth.showPassword', '显示密码')}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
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

              <div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-amber-600" />
                  </div>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={handleConfirmPasswordChange}
                    onBlur={handleConfirmPasswordBlur}
                    className={`w-full pl-10 pr-12 py-3 border-2 ${confirmPasswordError ? 'border-red-400' : 'border-amber-200'} rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500`}
                    placeholder={t('auth.passwordConfirmPlaceholder')}
                    autoComplete="new-password"
                    required
                    aria-label={t('auth.confirmPassword', '确认密码')}
                    aria-invalid={!!confirmPasswordError}
                    aria-describedby={confirmPasswordError ? "confirm-password-error" : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-amber-600 hover:text-amber-800"
                    aria-label={showConfirmPassword ? t('auth.hidePassword', '隐藏密码') : t('auth.showPassword', '显示密码')}
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <Toast
                  open={!!confirmPasswordError}
                  message={confirmPasswordError}
                  type="error"
                  duration={0}
                  placement="inline"
                  containerClassName="mt-2"
                  onClose={() => setConfirmPasswordError('')}
                />
              </div>
            </>
          ) : (
            <div>
              {/* 钥匙图标和提示信息在一行 */}
              <div className="flex items-center gap-2 mb-3">
                <KeyRound className="h-5 w-5 text-amber-600 flex-shrink-0" />
                <p className="text-sm text-amber-700">
                  {t('auth.verificationCodeSentTo', { email: email.trim() })}
                </p>
              </div>

              {/* 验证码输入框 */}
              <div className="relative">
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value)
                    if (e.target.value.trim()) setOtpError('')
                  }}
                  className={`w-full px-4 py-3 border-2 ${otpError ? 'border-red-400' : 'border-amber-200'} rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500`}
                  placeholder={t('auth.captchaPlaceholder')}
                  autoFocus
                  required
                  aria-label={t('auth.verificationCode', '验证码')}
                />
              </div>

              {/* 错误提示 */}
              <Toast
                open={!!otpError}
                message={otpError}
                type="error"
                duration={0}
                placement="inline"
                containerClassName="mt-2"
                onClose={() => setOtpError('')}
              />

              {/* 重新发送验证码按钮 - 居中 */}
              <div className="flex justify-center mt-3">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={cooldown > 0 || isResending}
                  className="text-sm text-amber-700 hover:text-amber-900 underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed"
                >
                  {cooldown > 0 ? t('auth.resendCooldown', { seconds: cooldown }) : t('auth.resendCode')}
                </button>
              </div>
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-amber-600 to-orange-600 text-white py-3 px-6 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50"
          >
            {isLoading 
               ? (verificationStep ? t('auth.verifying') : t('auth.registering')) 
               : (verificationStep ? t('auth.verifyAndLogin') : t('auth.register'))
            }
          </motion.button>
        </form>

        <div className="text-center mt-6">
          <p className="text-amber-700">
            {t('auth.hasAccount')}
            <button
              onClick={onToggle}
              className="text-amber-600 hover:text-amber-800 font-semibold ml-1 underline"
            >
              {t('auth.goLogin')}
            </button>
          </p>
        </div>
      </div>
      <Modal
        open={alreadyRegisteredModalOpen}
        title={t('common.tip')}
        message={t('auth.alreadyRegistered')}
        onClose={() => setAlreadyRegisteredModalOpen(false)}
        onConfirm={() => { setAlreadyRegisteredModalOpen(false); onToggle(); }}
        confirmText={t('auth.goLogin')}
      />
    </motion.div>
  )
}
