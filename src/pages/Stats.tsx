import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import NavigationHeader from '@/components/ui/NavigationHeader'
import ScrollContainer from '@/components/ui/ScrollContainer'
import { BarChart3, Trophy, Clock, Target } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/authStore'

export default function Stats() {
  const { t } = useTranslation()
  const { user, isAuthenticated } = useAuthStore()
  const [games, setGames] = useState<Array<{ id: string; result: 'win'|'lose'|'draw'; started_at: string; ended_at: string | null }>>([])

  useEffect(() => {
    if (!isAuthenticated || !user) return
    ;(async () => {
      const { data } = await supabase
        .from('games')
        .select('id,result,started_at,ended_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      setGames((data || []) as Array<{ id: string; result: 'win'|'lose'|'draw'; started_at: string; ended_at: string | null }>)
    })()
  }, [isAuthenticated, user])

  const stats = useMemo(() => {
    const total = games.length
    const wins = games.filter(g => g.result === 'win').length
    const winRate = total ? Math.round((wins / total) * 100) : 0
    const avgMinutes = total ? Math.round(games.reduce((acc, g) => {
      const s = new Date(g.started_at).getTime()
      const e = new Date(g.ended_at || g.started_at).getTime()
      return acc + Math.max(0, e - s)
    }, 0) / total / 60000) : 0

    // 计算最高连胜
    let bestStreak = 0
    let cur = 0
    for (const g of games.slice().reverse()) { // 按时间顺序
      if (g.result === 'win') {
        cur += 1
        bestStreak = Math.max(bestStreak, cur)
      } else if (g.result === 'lose') {
        cur = 0
      }
    }

    return { total, winRate, avgMinutes, bestStreak }
  }, [games])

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
            {t('stats.title')}
          </h1>
          <p className="text-xl text-amber-700">
            {t('stats.subtitle')}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* 总对局数 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <ScrollContainer>
              <div className="text-center">
                <BarChart3 className="w-12 h-12 text-amber-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-amber-900 mb-2">{t('stats.totalGames')}</h3>
                <p className="text-3xl font-bold text-amber-700">{stats.total}</p>
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 胜率 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <ScrollContainer>
              <div className="text-center">
                <Trophy className="w-12 h-12 text-amber-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-amber-900 mb-2">{t('stats.winRate')}</h3>
                <p className="text-3xl font-bold text-amber-700">{stats.winRate}%</p>
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 平均用时 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <ScrollContainer>
              <div className="text-center">
                <Clock className="w-12 h-12 text-amber-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-amber-900 mb-2">{t('stats.avgTime')}</h3>
                <p className="text-3xl font-bold text-amber-700">{stats.avgMinutes}分钟</p>
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 最高连胜 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <ScrollContainer>
              <div className="text-center">
                <Target className="w-12 h-12 text-amber-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-amber-900 mb-2">{t('stats.bestStreak')}</h3>
                <p className="text-3xl font-bold text-amber-700">{stats.bestStreak}</p>
              </div>
            </ScrollContainer>
          </motion.div>
        </div>

        {/* 可以进一步加入图表展示（留作增强） */}
      </div>
    </div>
  )
}
