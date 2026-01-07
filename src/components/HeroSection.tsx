import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import TraditionalButton from './ui/TraditionalButton'
import GamePiece from './ui/GamePiece'
import { Users, Bot, BookOpen, BarChart3 } from 'lucide-react'

export default function HeroSection() {
  return (
    <div className="relative min-h-screen flex items-center justify-center">
      {/* 主要内容 */}
      <div className="relative z-10 text-center px-4">
        {/* Favicon 图标展示 */}
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="mb-6 flex justify-center"
        >
          <div className="relative">
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="w-20 h-20 md:w-24 md:h-24"
            >
              <img src="/favicon.svg" alt="五子棋图标" className="w-full h-full drop-shadow-2xl" />
            </motion.div>
            {/* 光晕效果 */}
            <div className="absolute inset-0 -m-2 bg-gradient-to-r from-amber-400 to-orange-400 rounded-full opacity-30 blur-xl animate-pulse"></div>
          </div>
        </motion.div>

        {/* 主标题 */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="mb-8"
        >
          <h1 className="text-6xl md:text-8xl font-bold bg-gradient-to-r from-amber-800 via-orange-700 to-yellow-700 bg-clip-text text-transparent mb-4"
              style={{ fontFamily: 'KaiTi, serif' }}>
            五子棋
          </h1>
          <p className="text-2xl md:text-3xl text-amber-700 mb-2 font-medium">
            休闲对弈 · 智慧博弈
          </p>
          <p className="text-lg text-amber-700 font-medium" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
            传承千年棋艺，体验东方智慧
          </p>
        </motion.div>

        {/* 棋子装饰 */}
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex justify-center items-center gap-16 mb-12 px-4"
        >
          <motion.div
            animate={{ rotate: [0, 10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <GamePiece color="black" size="3xl" />
          </motion.div>

          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="text-4xl text-amber-900 font-bold" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>VS</div>
          </motion.div>

          <motion.div
            animate={{ rotate: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          >
            <GamePiece color="white" size="3xl" />
          </motion.div>
        </motion.div>

        {/* 功能按钮 */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12"
        >
          <Link to="/lobby">
            <TraditionalButton size="lg" className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>开始游戏</span>
            </TraditionalButton>
          </Link>
          
          <Link to="/rules">
            <TraditionalButton variant="secondary" size="lg" className="flex items-center space-x-2">
              <BookOpen className="w-5 h-5" />
              <span>游戏规则</span>
            </TraditionalButton>
          </Link>
        </motion.div>

        {/* 特色功能展示 */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-xl border-2 border-amber-200 shadow-lg"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-2">双人对战</h3>
              <p className="text-amber-700">与朋友一起对弈，体验真实博弈乐趣</p>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-xl border-2 border-amber-200 shadow-lg"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-2">AI对战</h3>
              <p className="text-amber-700">智能AI对手，挑战不同难度等级</p>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-xl border-2 border-amber-200 shadow-lg"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-2">战绩统计</h3>
              <p className="text-amber-700">详细记录对局，分析提升棋艺</p>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* 底部装饰 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, delay: 1.5 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
      >
        <div className="flex items-center space-x-4 text-amber-600">
          <div className="w-16 h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
          <span className="text-sm font-medium">传承千年智慧</span>
          <div className="w-16 h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
        </div>
      </motion.div>
    </div>
  )
}