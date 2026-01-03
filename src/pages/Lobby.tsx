import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import NavigationHeader from '@/components/ui/NavigationHeader'
import ScrollContainer from '@/components/ui/ScrollContainer'
import TraditionalButton from '@/components/ui/TraditionalButton'
import { Users, Bot, Trophy, Clock, Handshake } from 'lucide-react'

export default function Lobby() {
  const { t } = useTranslation()
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100">
      <NavigationHeader />

      <div className="container mx-auto px-4 pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-amber-900 mb-4" style={{ fontFamily: 'KaiTi, serif' }}>
            {t('lobby.title')}
          </h1>
          <p className="text-xl text-amber-700">
            {t('lobby.subtitle')}
          </p>
        </motion.div>

        {/* PC端两列布局，移动端单列 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch max-w-6xl mx-auto">
          {/* 双人对战 */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="h-full flex flex-col"
          >
            <ScrollContainer
              title={t('lobby.pvp.title')}
              subtitle={t('lobby.pvp.subtitle')}
              icon={<Users className="w-6 h-6" />}
            >
              <div className="flex flex-col h-full space-y-6">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-400 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-amber-900 mb-2">{t('lobby.pvp.title')}</h3>
                  <p className="text-amber-700 mb-6">
                    与好友面对面或在线对弈，体验真实的博弈乐趣
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3 text-amber-700">
                    <Trophy className="w-5 h-5 text-amber-500" />
                    <span>{t('lobby.pvp.feature1')}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-amber-700">
                    <Clock className="w-5 h-5 text-amber-500" />
                    <span>{t('lobby.pvp.feature2')}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-amber-700">
                    <Handshake className="w-5 h-5 text-amber-500" />
                    <span>亲友互动，其乐融融</span>
                  </div>
                </div>

                <div className="mt-auto mb-3">
                  <Link to="/game?mode=pvp" className="block w-2/3 mx-auto">
                    <TraditionalButton fullWidth size="md" className="h-12">
                      {t('lobby.pvp.cta')}
                    </TraditionalButton>
                  </Link>
                </div>
              </div>
            </ScrollContainer>
          </motion.div>

          {/* AI对战 */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="h-full flex flex-col"
          >
            <ScrollContainer
              title={t('lobby.ai.title')}
              subtitle={t('lobby.ai.subtitle')}
              icon={<Bot className="w-6 h-6" />}
            >
              <div className="flex flex-col h-full space-y-6">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-400 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Bot className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-amber-900 mb-2">{t('lobby.ai.title')}</h3>
                  <p className="text-amber-700 mb-6">
                    挑战不同难度的AI对手，提升您的棋艺水平
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3 text-amber-700">
                    <Trophy className="w-5 h-5 text-amber-500" />
                    <span>智能算法，步步为营</span>
                  </div>
                  <div className="flex items-center space-x-3 text-amber-700">
                    <Clock className="w-5 h-5 text-amber-500" />
                    <span>即时响应，无需等待</span>
                  </div>
                </div>

                <div className="mt-auto space-y-3">
                  <h4 className="text-lg font-semibold text-amber-900">{t('lobby.ai.chooseDifficulty')}</h4>
                  <div className="grid grid-cols-3 gap-3 items-stretch mb-3">
                    <Link to="/game?mode=ai&difficulty=easy" className="block">
                      <TraditionalButton variant="accent" tone="light" size="md" fullWidth className="h-12">
                        {t('common.difficulty.easy')}
                      </TraditionalButton>
                    </Link>
                    <Link to="/game?mode=ai&difficulty=medium" className="block">
                      <TraditionalButton variant="accent" tone="normal" size="md" fullWidth className="h-12">
                        {t('common.difficulty.medium')}
                      </TraditionalButton>
                    </Link>
                    <Link to="/game?mode=ai&difficulty=hard" className="block">
                      <TraditionalButton variant="accent" tone="dark" size="md" fullWidth className="h-12">
                        {t('common.difficulty.hard')}
                      </TraditionalButton>
                    </Link>
                  </div>
                </div>
              </div>
            </ScrollContainer>
          </motion.div>
        </div>

        {/* 快捷功能 */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-12"
        >
          <ScrollContainer
            title="快捷功能"
            subtitle="更多实用功能"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link to="/replay" className="block">
                <TraditionalButton variant="secondary" fullWidth>
                  棋局回放
                </TraditionalButton>
              </Link>
              <Link to="/stats" className="block">
                <TraditionalButton variant="secondary" fullWidth>
                  成绩统计
                </TraditionalButton>
              </Link>
              <Link to="/settings" className="block">
                <TraditionalButton variant="secondary" fullWidth>
                  游戏设置
                </TraditionalButton>
              </Link>
              <Link to="/rules" className="block">
                <TraditionalButton variant="secondary" fullWidth>
                  规则说明
                </TraditionalButton>
              </Link>
            </div>
          </ScrollContainer>
        </motion.div>
      </div>
    </div>
  )
}
