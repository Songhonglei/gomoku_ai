import { useState, useEffect } from 'react'
import LoginForm from '@/components/LoginForm'
import RegisterForm from '@/components/RegisterForm'
import UpdatePasswordForm from '@/components/UpdatePasswordForm'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [isRecovery, setIsRecovery] = useState(false)
  const enableGuestMode = useAuthStore((s) => s.enableGuestMode)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const guestMode = useAuthStore((s) => s.guestMode)
  const navigate = useNavigate()

  useEffect(() => {
    // Check for recovery hash immediately
    if (window.location.hash.includes('type=recovery')) {
      setIsRecovery(true)
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecovery(true)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    // Don't navigate if in recovery mode (check both state and hash)
    const isInRecoveryMode = isRecovery || window.location.hash.includes('type=recovery')
    if (!isInRecoveryMode && (isAuthenticated || guestMode)) {
      navigate('/lobby', { replace: true })
    }
  }, [isAuthenticated, guestMode, navigate, isRecovery])

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-100 via-orange-50 to-yellow-100 flex items-center justify-center p-4">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-amber-200 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-48 h-48 bg-orange-200 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-yellow-200 rounded-full opacity-20 blur-2xl"></div>
      </div>

      {/* 主标题 */}
      <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-center">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-6xl font-bold bg-gradient-to-r from-amber-800 via-orange-700 to-yellow-700 bg-clip-text text-transparent mb-2"
          style={{ fontFamily: 'KaiTi, serif' }}
        >
          五子棋
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-amber-700 text-lg"
        >
          休闲对弈 · 智慧博弈
        </motion.p>
      </div>

      {/* 认证表单 */}
      <div className="relative z-10">
        {isRecovery ? (
          <UpdatePasswordForm />
        ) : isLogin ? (
          <LoginForm onToggle={() => setIsLogin(false)} />
        ) : (
          <RegisterForm onToggle={() => setIsLogin(true)} />
        )}
      </div>

      {/* 装饰元素 */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="flex items-center space-x-2 text-amber-600"
        >
          <div className="w-8 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
          <span className="text-sm">传统棋艺</span>
          <div className="w-8 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
        </motion.div>
      </div>

      {/* 游客模式入口 */}
      <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => { enableGuestMode(); navigate('/lobby') }}
          className="px-6 py-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-lg font-semibold shadow-lg"
        >
          以游客身份进入
        </motion.button>
      </div>
    </div>
  )
}
