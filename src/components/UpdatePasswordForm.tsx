import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Lock, Eye, EyeOff } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useNavigate } from 'react-router-dom'
import Modal from './ui/Modal'
import Toast from './ui/Toast'

export default function UpdatePasswordForm() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [confirmPasswordError, setConfirmPasswordError] = useState('')
  const [successOpen, setSuccessOpen] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return
    setPasswordError('')
    setConfirmPasswordError('')

    try {
      if (!password) {
        setPasswordError(t('auth.passwordRequired', '请输入密码'))
        return
      }
      if (!confirmPassword) {
        setConfirmPasswordError(t('auth.passwordRequired', '请输入密码'))
        return
      }
      if (password.length < 8) {
        setPasswordError(t('auth.weakPassword', '密码长度至少为8位'))
        return
      }

      if (password !== confirmPassword) {
        setConfirmPasswordError(t('auth.passwordMismatch'))
        return
      }

      setIsLoading(true)
      const { error } = await supabase.auth.updateUser({ password: password })

      if (error) throw error

      setSuccessOpen(true)
    } catch (error: unknown) {
      let msg = t('auth.updatePasswordFailed', '更新密码失败')
      const raw = ((error as { message?: string })?.message || '').toLowerCase()
      if (raw.includes('weak password')) {
        msg = t('auth.weakPassword')
        setPasswordError(msg)
      } else {
        setPasswordError(msg)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleSuccessClose = async () => {
    setSuccessOpen(false)
    // Clear session to force re-login with new password
    await supabase.auth.signOut()
    navigate('/auth', { replace: true })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-md mx-auto"
    >
      <div className="bg-gradient-to-br from-amber-50 to-orange-100 p-8 rounded-2xl shadow-2xl border-2 border-amber-200">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-amber-900 mb-2">{t('auth.updatePasswordTitle', '设置新密码')}</h2>
          <p className="text-amber-700">{t('auth.updatePasswordSubtitle', '请为您的账号设置一个新的密码')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div>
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
                  if (passwordError && next.length >= 8) setPasswordError('')
                }}
                className={`w-full pl-10 pr-12 py-3 border-2 ${passwordError ? 'border-red-400' : 'border-amber-200'} rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500`}
                placeholder={t('auth.newPasswordPlaceholder', '请输入新密码')}
                autoComplete="new-password"
                autoFocus
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-amber-600 hover:text-amber-800"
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
                onChange={(e) => {
                  const next = e.target.value
                  setConfirmPassword(next)
                  if (confirmPasswordError && next === password) setConfirmPasswordError('')
                }}
                className={`w-full pl-10 pr-12 py-3 border-2 ${confirmPasswordError ? 'border-red-400' : 'border-amber-200'} rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-amber-900 placeholder-amber-500`}
                placeholder={t('auth.passwordConfirmPlaceholder')}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-amber-600 hover:text-amber-800"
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

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-amber-600 to-orange-600 text-white py-3 px-6 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50"
          >
            {isLoading ? t('auth.updating', '更新中...') : t('auth.updatePassword', '更新密码')}
          </motion.button>
        </form>
      </div>
      <Modal
        open={successOpen}
        title={t('common.tip')}
        message={t('auth.updatePasswordSuccess', '密码更新成功，请使用新密码登录')}
        onClose={handleSuccessClose}
        onConfirm={handleSuccessClose}
        confirmText={t('common.confirm')}
      />
    </motion.div>
  )
}
