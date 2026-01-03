import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'
import { motion } from 'framer-motion'
import { User, Lock, Mail, KeyRound } from 'lucide-react'
import Modal from './ui/Modal'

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
  
  const [isLoading, setIsLoading] = useState(false)
  const [errorOpen, setErrorOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isRegisteredError, setIsRegisteredError] = useState(false)
  const register = useAuthStore((state) => state.register)
  const verifyOtp = useAuthStore((state) => state.verifyOtp)

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setIsRegisteredError(false)
    
    try {
      if (!verificationStep) {
        if (!username || !email || !password || !confirmPassword) {
          setErrorMessage(t('auth.fillAllFields', '请填写所有必填项'))
          setErrorOpen(true)
          setIsLoading(false)
          return
        }

        if (!isValidEmail(email)) {
            setErrorMessage(t('auth.invalidEmail', '请输入有效的邮箱地址'))
            setErrorOpen(true)
            setIsLoading(false)
            return
        }

        if (password !== confirmPassword) {
          setErrorMessage(t('auth.passwordMismatch'))
          setErrorOpen(true)
          setIsLoading(false)
          return
        }
        
        const result = await register(email, password, username)
        if (result && result.needsOtp) {
           setVerificationStep(true)
           // Optional: show a toast or message
           setErrorMessage(t('auth.checkEmailForCode'))
           setErrorOpen(true)
        }
      } else {
        if (!otp) {
           setErrorMessage(t('auth.captchaPlaceholder', '请输入验证码'))
           setErrorOpen(true)
           setIsLoading(false)
           return
        }
        await verifyOtp(email, otp, username)
      }
    } catch (error: unknown) {
      let msg = t('auth.registerFailed')
      const raw = (error as { message?: string })?.message || ''
      
      // Supabase error messages can vary, check for common patterns
      if (raw.includes('already registered') || raw.includes('User already registered')) {
        msg = t('auth.alreadyRegistered')
        setIsRegisteredError(true)
      } else if (raw.includes('weak password')) {
        msg = t('auth.weakPassword')
      } else if (raw.includes('Token has expired or is invalid')) {
        msg = t('auth.captchaInvalid')
      }
      setErrorMessage(msg)
      setErrorOpen(true)
    } finally {
      setIsLoading(false)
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
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500"
                  placeholder={t('auth.usernamePlaceholder')}
                  required
                />
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-amber-600" />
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

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-amber-600" />
                </div>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500"
                  placeholder={t('auth.passwordConfirmPlaceholder')}
                  required
                />
              </div>
            </>
          ) : (
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <KeyRound className="h-5 w-5 text-amber-600" />
              </div>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500"
                placeholder={t('auth.captchaPlaceholder')}
                required
              />
              <p className="text-sm text-amber-700 mt-2 text-center">
                  {t('auth.checkEmailForCode')}
              </p>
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
        open={errorOpen} 
        title={t('common.tip')} 
        message={errorMessage} 
        onClose={() => setErrorOpen(false)} 
        onConfirm={isRegisteredError ? () => { setErrorOpen(false); onToggle(); } : undefined}
        confirmText={isRegisteredError ? t('auth.goLogin') : undefined}
      />
    </motion.div>
  )
}
