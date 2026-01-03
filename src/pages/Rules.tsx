import NavigationHeader from '@/components/ui/NavigationHeader'
import ScrollContainer from '@/components/ui/ScrollContainer'
import TraditionalCard from '@/components/ui/TraditionalCard'
import { motion } from 'framer-motion'
import { Target, Hash, Crown, Clock } from 'lucide-react'

export default function Rules() {
  const rules = [
    {
      icon: <Target className="w-6 h-6 text-amber-600" />,
      title: "游戏目标",
      content: "在15×15的棋盘上，黑白双方轮流落子，率先在横、竖、斜任意方向上连成五子的一方获胜。"
    },
    {
      icon: <Hash className="w-6 h-6 text-amber-600" />,
      title: "棋盘规格",
      content: "标准五子棋棋盘为15×15的网格，共有225个交叉点。棋子下在网格的交叉点上。"
    },
    {
      icon: <Crown className="w-6 h-6 text-amber-600" />,
      title: "获胜条件",
      content: "一方在任意方向上形成连续的五个同色棋子即为获胜，超过五子不算获胜。"
    },
    {
      icon: <Clock className="w-6 h-6 text-amber-600" />,
      title: "对局规则",
      content: "黑方先行，双方轮流落子，每次只能下一子。对局过程中可以认输或求和。"
    }
  ]

  const strategies = [
    "活四：两端都没有被阻挡的连续四子，对方无法防守",
    "冲四：一端被阻挡的连续四子，对方只能防守一点",
    "活三：两端都没有被阻挡的连续三子，可以形成活四",
    "眠三：一端被阻挡的连续三子，威胁较小",
    "活二：两端都没有被阻挡的连续二子，是进攻的基础"
  ]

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
            五子棋规则
          </h1>
          <p className="text-xl text-amber-700">
            了解游戏规则，提升对弈技巧
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto space-y-8">
          {/* 基本规则 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <ScrollContainer
              title="基本规则"
              subtitle="五子棋的基本玩法"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {rules.map((rule, index) => (
                  <TraditionalCard
                    key={index}
                    title={rule.title}
                    icon={rule.icon}
                    className="h-full"
                  >
                    <p className="text-amber-700 leading-relaxed">
                      {rule.content}
                    </p>
                  </TraditionalCard>
                ))}
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 棋型介绍 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <ScrollContainer
              title="基础棋型"
              subtitle="常见棋型及其威胁程度"
            >
              <div className="space-y-4">
                {strategies.map((strategy, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className="flex items-start space-x-3 p-4 bg-gradient-to-r from-amber-25 to-orange-25 rounded-lg border border-amber-200"
                  >
                    <div className="w-2 h-2 bg-amber-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-amber-800 leading-relaxed">{strategy}</p>
                  </motion.div>
                ))}
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 游戏控制 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <ScrollContainer
              title="游戏控制"
              subtitle="对局中的操作选项"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <TraditionalCard
                  title="悔棋"
                  className="text-center"
                >
                  <p className="text-amber-700">
                    撤销上一步落子，重新思考策略
                  </p>
                </TraditionalCard>

                <TraditionalCard
                  title="求和"
                  className="text-center"
                >
                  <p className="text-amber-700">
                    向对方提出和棋请求，双方同意后平局结束
                  </p>
                </TraditionalCard>

                <TraditionalCard
                  title="认输"
                  className="text-center"
                >
                  <p className="text-amber-700">
                    主动认输，结束当前对局
                  </p>
                </TraditionalCard>
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 游戏礼仪 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <ScrollContainer
              title="对弈礼仪"
              subtitle="良好的对弈习惯"
            >
              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200">
                  <h4 className="font-semibold text-amber-900 mb-2">尊重对手</h4>
                  <p className="text-amber-700">保持良好的对弈态度，不干扰对手思考</p>
                </div>
                <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200">
                  <h4 className="font-semibold text-amber-900 mb-2">认真对局</h4>
                  <p className="text-amber-700">每步棋都要认真思考，不随意落子</p>
                </div>
                <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200">
                  <h4 className="font-semibold text-amber-900 mb-2">胜不骄败不馁</h4>
                  <p className="text-amber-700">保持平常心，从每局棋中学习和提升</p>
                </div>
              </div>
            </ScrollContainer>
          </motion.div>
        </div>
      </div>
    </div>
  )
}