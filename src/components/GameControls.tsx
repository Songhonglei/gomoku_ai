import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import TraditionalButton from './ui/TraditionalButton'
import { RotateCcw, Flag, Handshake, Play, Pause, Save, Upload } from 'lucide-react'

interface GameControlsProps {
  onUndo: () => void
  onResign: () => void
  onDraw: () => void
  onSave?: () => void
  onImport?: () => void
  canUndo: boolean
  isGameOver: boolean
  isPaused: boolean
  onPause: () => void
  currentPlayer: 'black' | 'white'
  isAIThinking?: boolean
}

export default function GameControls({
  onUndo,
  onResign,
  onDraw,
  onSave,
  onImport,
  canUndo,
  isGameOver,
  isPaused,
  onPause,
  currentPlayer,
  isAIThinking = false
}: GameControlsProps) {
  const { t } = useTranslation()
  const playerColor = currentPlayer === 'black' ? 'text-white' : 'game-controls-text'
  const playerBg = currentPlayer === 'black' ? 'bg-gradient-to-r from-gray-800 to-black' : 'bg-gradient-to-r from-white to-gray-100'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="game-controls-base p-6 rounded-xl shadow-lg border-2"
    >
      {/* 当前玩家指示器 */}
      <div className="text-center mb-6">
        <div className={`inline-flex items-center space-x-3 px-6 py-3 rounded-lg ${playerBg} border-2 ${currentPlayer === 'black' ? 'border-gray-700' : 'border-gray-300'} shadow-md`}>
          <div className={`w-3 h-3 rounded-full ${currentPlayer === 'black' ? 'bg-white' : 'bg-black'} ring-2 ${currentPlayer === 'black' ? 'ring-white/70' : 'ring-black/30'}`}></div>
          <span className={`text-lg font-bold ${playerColor}`}>
            {isAIThinking ? t('game.aiThinking') : `${currentPlayer === 'black' ? t('game.black') : t('game.white')}${t('game.turnSuffix')}`}
          </span>
        </div>
      </div>

      {/* 游戏控制按钮 */}
      <div className="grid grid-cols-2 gap-3">
        <TraditionalButton
          onClick={onUndo}
          disabled={!canUndo || isGameOver || isAIThinking}
          variant="secondary"
          size="md"
          className="flex items-center space-x-2 h-12"
          fullWidth
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t('controls.undo')}</span>
        </TraditionalButton>

        <TraditionalButton
          onClick={onPause}
          disabled={isGameOver || isAIThinking}
          variant="secondary"
          size="md"
          className="flex items-center space-x-2 h-12"
          fullWidth
        >
          {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          <span>{isPaused ? t('controls.resume') : t('controls.pause')}</span>
        </TraditionalButton>

        <TraditionalButton
          onClick={onDraw}
          disabled={isGameOver || isAIThinking}
          variant="accent"
          size="md"
          className="flex items-center space-x-2 h-12"
          fullWidth
        >
          <Handshake className="w-4 h-4" />
          <span>{t('controls.draw')}</span>
        </TraditionalButton>

        <TraditionalButton
          onClick={onResign}
          disabled={isGameOver || isAIThinking}
          variant="primary"
          size="md"
          className="flex items-center space-x-2 h-12"
          fullWidth
        >
          <Flag className="w-4 h-4" />
          <span>{t('controls.resign')}</span>
        </TraditionalButton>

        <TraditionalButton
          onClick={onSave}
          disabled={isAIThinking}
          variant="accent"
          size="md"
          className="flex items-center space-x-2 h-12"
          fullWidth
        >
          <Save className="w-4 h-4" />
          <span>{t('game.save')}</span>
        </TraditionalButton>

        <TraditionalButton
          onClick={onImport}
          disabled={isAIThinking}
          variant="accent"
          size="md"
          className="flex items-center space-x-2 h-12"
          fullWidth
        >
          <Upload className="w-4 h-4" />
          <span>{t('game.import')}</span>
        </TraditionalButton>
      </div>

      {/* 游戏状态提示 */}
      {isGameOver && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 p-4 bg-gradient-to-r from-amber-100 to-orange-100 rounded-lg border-2 border-amber-300 text-center"
        >
          <p className="text-amber-800 font-semibold">
            游戏结束
          </p>
        </motion.div>
      )}
    </motion.div>
  )
}
