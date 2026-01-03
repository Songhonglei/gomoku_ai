import { motion } from 'framer-motion'
import NavigationHeader from '@/components/ui/NavigationHeader'
import ScrollContainer from '@/components/ui/ScrollContainer'
import TraditionalButton from '@/components/ui/TraditionalButton'
import { User, Trophy, Clock, Target, Star, Crown } from 'lucide-react'

export default function Profile() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100">
      <NavigationHeader />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-amber-900 mb-4" style={{ fontFamily: 'KaiTi, serif' }}>
            个人中心
          </h1>
          <p className="text-xl text-amber-700">
            管理个人信息，查看游戏成就
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto space-y-8">
          {/* 用户信息卡片 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <ScrollContainer title="用户信息" icon={<User className="w-5 h-5" />}>
              <div className="flex items-center space-x-6">
                <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
                  <User className="w-10 h-10 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-amber-900 mb-2">围棋爱好者</h3>
                  <p className="text-amber-700 mb-1">等级：初学者</p>
                  <p className="text-amber-600">注册时间：2024年</p>
                </div>
                <TraditionalButton variant="secondary" size="sm">
                  编辑资料
                </TraditionalButton>
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 成就展示 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <ScrollContainer title="我的成就" icon={<Trophy className="w-5 h-5" />}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg border border-amber-200">
                  <Star className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                  <h4 className="font-bold text-amber-900 mb-1">首胜</h4>
                  <p className="text-sm text-amber-600">获得第一场胜利</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200 opacity-50">
                  <Crown className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <h4 className="font-bold text-gray-600 mb-1">连胜王</h4>
                  <p className="text-sm text-gray-500">连续获得5场胜利</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200 opacity-50">
                  <Target className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <h4 className="font-bold text-gray-600 mb-1">精准打击</h4>
                  <p className="text-sm text-gray-500">一回合内形成活四</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200 opacity-50">
                  <Clock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <h4 className="font-bold text-gray-600 mb-1">时间管理大师</h4>
                  <p className="text-sm text-gray-500">在30秒内完成一局</p>
                </div>
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 统计数据 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <ScrollContainer title="统计数据" icon={<Target className="w-5 h-5" />}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-900 mb-1">0</div>
                  <div className="text-amber-700">总对局</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-900 mb-1">0%</div>
                  <div className="text-amber-700">胜率</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-900 mb-1">0</div>
                  <div className="text-amber-700">连胜</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-900 mb-1">0</div>
                  <div className="text-amber-700">最高等级</div>
                </div>
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 最近对局 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <ScrollContainer title="最近对局" subtitle="最近10局对战记录">
              <div className="text-center py-8">
                <div className="text-6xl mb-4">📊</div>
                <h3 className="text-xl font-bold text-amber-900 mb-2">暂无对局记录</h3>
                <p className="text-amber-700 mb-4">开始您的第一局对弈吧！</p>
                <TraditionalButton variant="primary" size="lg">
                  开始对局
                </TraditionalButton>
              </div>
            </ScrollContainer>
          </motion.div>
        </div>
      </div>
    </div>
  )
}