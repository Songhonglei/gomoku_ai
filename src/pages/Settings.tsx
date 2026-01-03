import { motion } from 'framer-motion'
import { useState } from 'react'
import NavigationHeader from '@/components/ui/NavigationHeader'
import ScrollContainer from '@/components/ui/ScrollContainer'
import TraditionalButton from '@/components/ui/TraditionalButton'
import { Volume2, Globe, Palette, Bell } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import i18n from '@/lib/i18n'
import { setSceneryThemeVariables } from '@/lib/scenery'

export default function Settings() {
  const navigate = useNavigate()
  const initial = (localStorage.getItem('gomoku_theme') as 'classic' | 'nature' | 'ocean' | 'scenery' | 'cyberpunk' | 'kawaii' | null) || 'classic'
  const [selectedTheme, setSelectedTheme] = useState<'classic' | 'nature' | 'ocean' | 'scenery' | 'cyberpunk' | 'kawaii'>(initial)

  const applyTheme = (name: 'classic' | 'nature' | 'ocean' | 'scenery' | 'cyberpunk' | 'kawaii') => {
    const root = document.documentElement
    root.classList.remove('theme-classic', 'theme-nature', 'theme-ocean', 'theme-scenery', 'theme-cyberpunk', 'theme-kawaii')
    root.classList.add(`theme-${name}`)
    localStorage.setItem('gomoku_theme', name)
    setSelectedTheme(name)

    // 如果选择随机风景主题，设置随机风景背景
    if (name === 'scenery') {
      setSceneryThemeVariables()
    }
  }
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
            游戏设置
          </h1>
          <p className="text-xl text-amber-700">
            个性化您的对弈体验
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto space-y-6">
          {/* 音效设置 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <ScrollContainer title="音效设置" icon={<Volume2 className="w-5 h-5" />}>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-amber-900 font-medium">落子音效</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-amber-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-amber-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-amber-900 font-medium">背景音乐</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-amber-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-amber-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                  </label>
                </div>
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 语言设置 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <ScrollContainer title="语言设置" icon={<Globe className="w-5 h-5" />}>
              <div className="space-y-4">
                <div>
                  <label className="block text-amber-900 font-medium mb-2">界面语言</label>
                  <select
                    defaultValue={i18n.language}
                    onChange={(e) => i18n.changeLanguage(e.target.value)}
                    className="w-full p-3 bg-white border border-amber-300 rounded-lg text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="zh-CN">简体中文</option>
                    <option value="en">English</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-amber-900 font-medium">自动检测语言</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-amber-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-amber-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                  </label>
                </div>
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 主题设置 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <ScrollContainer title="主题设置" icon={<Palette className="w-5 h-5" />}>
              <div className="space-y-4">
                <div>
                  <label className="block text-amber-900 font-medium mb-2">棋盘主题</label>
                  <div className="grid grid-cols-3 gap-3">
                    <button onClick={() => applyTheme('classic')} className={`p-3 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg cursor-pointer w-full border ${selectedTheme==='classic'?'border-amber-600 ring-2 ring-amber-300':'border-amber-300'}`}>
                      <div className="text-center text-sm text-amber-800 font-medium">古典</div>
                    </button>
                    <button onClick={() => applyTheme('nature')} className={`p-3 bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg cursor-pointer w-full border ${selectedTheme==='nature'?'border-amber-600 ring-2 ring-amber-300':'border-gray-300'}`}>
                      <div className="text-center text-sm text-green-700 font-medium">自然</div>
                    </button>
                    <button onClick={() => applyTheme('ocean')} className={`p-3 bg-gradient-to-br from-cyan-100 to-blue-100 rounded-lg cursor-pointer w-full border ${selectedTheme==='ocean'?'border-cyan-500 ring-2 ring-cyan-300':'border-cyan-300'}`}>
                      <div className="text-center text-sm text-cyan-700 font-medium">海洋之心</div>
                    </button>
                    <button onClick={() => applyTheme('scenery')} className={`p-3 bg-gradient-to-br from-amber-100 to-yellow-100 rounded-lg cursor-pointer w-full border ${selectedTheme==='scenery'?'border-amber-600 ring-2 ring-amber-300':'border-amber-300'}`}>
                      <div className="text-center text-sm text-amber-800 font-medium">随机风景</div>
                    </button>
                    <button onClick={() => applyTheme('cyberpunk')} className={`p-3 bg-gradient-to-br from-slate-900 to-purple-900 rounded-lg cursor-pointer w-full border ${selectedTheme==='cyberpunk'?'border-cyan-400 ring-2 ring-cyan-300':'border-purple-600'}`}>
                      <div className="text-center text-sm text-cyan-300 font-medium">赛博朋克</div>
                    </button>
                    <button onClick={() => applyTheme('kawaii')} className={`p-3 bg-gradient-to-br from-pink-100 to-rose-100 rounded-lg cursor-pointer w-full border ${selectedTheme==='kawaii'?'border-pink-500 ring-2 ring-pink-300':'border-pink-300'}`}>
                      <div className="text-center text-sm text-pink-600 font-medium">少女可爱</div>
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-amber-900 font-medium">动画效果</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-amber-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-amber-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                  </label>
                </div>
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 通知设置 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <ScrollContainer title="通知设置" icon={<Bell className="w-5 h-5" />}>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-amber-900 font-medium">对局提醒</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-amber-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-amber-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-amber-900 font-medium">成就通知</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-amber-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-amber-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                  </label>
                </div>
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 保存按钮 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-center"
          >
            <TraditionalButton variant="primary" size="lg" onClick={() => navigate('/lobby')}>
              保存设置
            </TraditionalButton>
          </motion.div>
        </div>

        {/* 功能开发中提示 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-12 text-center"
        >
          <ScrollContainer title="更多设置" subtitle="功能开发中">
            <div className="text-center py-8">
              <div className="text-6xl mb-4">⚙️</div>
              <p className="text-lg text-amber-700 mb-4">
                更多个性化设置正在开发中...
              </p>
              <p className="text-amber-600">
                包括快捷键设置、AI难度调节、对局规则自定义等高级功能
              </p>
            </div>
          </ScrollContainer>
        </motion.div>
      </div>
    </div>
  )
}
