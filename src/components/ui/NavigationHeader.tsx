import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { User, Settings, Home, Gamepad2, BarChart3, PlayCircle, LogOut } from 'lucide-react'
import TraditionalButton from './TraditionalButton'
import { useTranslation } from 'react-i18next'

export default function NavigationHeader() {
  const { user, logout } = useAuthStore()
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()

  const navItems = [
    { path: '/', label: t('nav.home'), icon: Home },
    { path: '/lobby', label: t('nav.lobby'), icon: Gamepad2 },
    { path: '/stats', label: t('nav.stats'), icon: BarChart3 },
    { path: '/replay', label: t('nav.replay'), icon: PlayCircle },
    { path: '/settings', label: t('nav.settings'), icon: Settings },
  ]

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-amber-100 via-orange-50 to-amber-100 shadow-lg border-b-2 border-amber-200"
    >
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="text-2xl font-bold bg-gradient-to-r from-amber-800 to-orange-700 bg-clip-text text-transparent" style={{ fontFamily: 'KaiTi, serif' }}>
              五子棋
            </div>
          </Link>

          {/* 导航菜单 */}
          <nav className="hidden md:flex items-center space-x-6">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 ${
                    isActive 
                      ? 'bg-amber-200 text-amber-900 shadow-md' 
                      : 'text-amber-700 hover:bg-amber-100 hover:text-amber-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* 用户信息 */}
          <div className="flex items-center space-x-4">
            {user && (
              <div className="flex items-center space-x-2 text-amber-700">
                <User className="w-4 h-4" />
                <span className="font-medium">{user.username}</span>
                <span className="text-xs bg-amber-200 px-2 py-1 rounded-full">
                  等级 {user.level}
                </span>
              </div>
            )}
            
            <TraditionalButton
              variant="secondary"
              size="sm"
              onClick={handleLogout}
              className="flex items-center space-x-2"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('action.logout')}</span>
            </TraditionalButton>
          </div>
        </div>
      </div>

      {/* 移动端导航 */}
      <div className="md:hidden border-t border-amber-200">
        <div className="container mx-auto px-4 py-2">
          <div className="flex justify-around">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center space-y-1 p-2 rounded-lg ${
                    isActive 
                      ? 'text-amber-900 bg-amber-100' 
                      : 'text-amber-600'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs">{item.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </motion.header>
  )
}
