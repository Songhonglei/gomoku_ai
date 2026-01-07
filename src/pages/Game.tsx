import { useEffect, useState, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import NavigationHeader from '@/components/ui/NavigationHeader'
import GameBoard from '@/components/GameBoard'
import GameControls from '@/components/GameControls'
import { useGameStore } from '@/stores/gameStore'
import { useAuthStore } from '@/stores/authStore'
import { GameMode, GameDifficulty, GameSettings } from '@/types/game'
import ScrollContainer from '@/components/ui/ScrollContainer'
import { Crown, Clock, Brain, Image, Upload, X } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import { setSceneryBackground, getCustomImages, getRandomSceneryImage } from '@/lib/scenery'

export default function Game() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const { gameState, gameSettings, initializeGame, makeMove, undoMove, saveGame, loadGame, isAIThinking } = useGameStore()
  const { user } = useAuthStore()
  const [isPaused, setIsPaused] = useState(false)
  const [timeLeft, setTimeLeft] = useState({ black: 600, white: 600 }) // 10分钟
  const fileInputRef = useRef<HTMLInputElement>(null)
  const bgFileInputRef = useRef<HTMLInputElement>(null)
  const [tipOpen, setTipOpen] = useState(false)
  const [tipMessage, setTipMessage] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirmMessage, setConfirmMessage] = useState('')
  const [confirmKind, setConfirmKind] = useState<'resign' | 'draw' | null>(null)
  const [customImages, setCustomImages] = useState<string[]>([])
  const [bgUploadError, setBgUploadError] = useState('')
  const currentTheme = localStorage.getItem('gomoku_theme') || 'classic'

  // Add game-page class to body
  useEffect(() => {
    document.body.classList.add('game-page')
    return () => {
      document.body.classList.remove('game-page')
    }
  }, [])

  // 初始化游戏
  useEffect(() => {
    const mode = searchParams.get('mode') as GameMode || 'pvp'
    const difficulty = searchParams.get('difficulty') as GameDifficulty || 'medium'

    const settings: GameSettings = {
      mode,
      difficulty: mode === 'ai' ? difficulty : undefined,
      timeLimit: 600,
      allowUndo: true
    }

    initializeGame(settings)
  }, [searchParams, initializeGame])

  // 计时器
  useEffect(() => {
    if (!gameState.gameStartTime || gameState.isGameOver || isPaused) return

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        const newTime = { ...prev }
        if (gameState.currentPlayer === 'black') {
          newTime.black = Math.max(0, prev.black - 1)
        } else {
          newTime.white = Math.max(0, prev.white - 1)
        }
        return newTime
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [gameState.currentPlayer, gameState.gameStartTime, gameState.isGameOver, isPaused])

  // 处理落子
  const handleCellClick = (row: number, col: number) => {
    if (isPaused || gameState.isGameOver || isAIThinking) return
    // AI模式下只有黑方（玩家）可以落子
    if (gameSettings.mode === 'ai' && gameState.currentPlayer !== 'black') return
    makeMove({ row, col })
  }

  // 处理悔棋
  const handleUndo = () => {
    undoMove()
  }

  // 处理认输
  const handleResign = () => {
    setConfirmMessage(t('game.confirmResign'))
    setConfirmKind('resign')
    setConfirmOpen(true)
  }

  // 处理求和
  const handleDraw = () => {
    setConfirmMessage(t('game.confirmDraw'))
    setConfirmKind('draw')
    setConfirmOpen(true)
  }

  // 处理暂停
  const handlePause = () => {
    setIsPaused(!isPaused)
  }

  const handleSave = () => {
    const data = {
      gameState,
      gameSettings,
      savedAt: new Date().toISOString()
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gomoku-save-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    if (user) {
      saveGame(user.id)
    }
    setTipMessage(t('game.saved'))
    setTipOpen(true)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string)
        
        if (!data.gameState || !data.gameState.board || !data.gameSettings) {
          throw new Error('Invalid structure')
        }
        if (data.gameState.board.length !== 15 || data.gameState.board[0].length !== 15) {
          throw new Error('Invalid board size')
        }
        
        loadGame(data.gameState, data.gameSettings)
      } catch (error) {
        console.error(error)
        setTipMessage(t('game.invalidGameFile'))
        setTipOpen(true)
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // 加载自定义图片
  useEffect(() => {
    setCustomImages(getCustomImages())

    // 如果是随机风景主题，每次刷新页面随机选择背景
    const currentTheme = localStorage.getItem('gomoku_theme')
    if (currentTheme === 'scenery') {
      setSceneryBackground(getRandomSceneryImage())
    }
  }, [])

  // 处理背景图片上传
  const handleBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setBgUploadError('')

    try {
      const reader = new FileReader()
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string

        // 验���文件类型
        if (!file.type.startsWith('image/')) {
          setBgUploadError('请选择图片文件')
          return
        }

        // 验证文件大小（限制5MB）
        const maxSize = 5 * 1024 * 1024
        if (file.size > maxSize) {
          setBgUploadError('图片大小不能超过5MB')
          return
        }

        // 保存到localStorage
        const customImages = getCustomImages()
        customImages.push(dataUrl)
        if (customImages.length > 10) {
          customImages.shift()
        }
        try {
          localStorage.setItem('gomoku_custom_scenery_images', JSON.stringify(customImages))

          // 应用为背景
          setSceneryBackground(dataUrl)

          // 刷新列表
          setCustomImages([...customImages])

          setTipMessage('背景图片已设置')
          setTipOpen(true)
        } catch {
          setBgUploadError('保存失败，存储空间不足')
        }
      }
      reader.onerror = () => {
        setBgUploadError('读取图片失败')
      }
      reader.readAsDataURL(file)
    } catch {
      setBgUploadError('上传失败')
    } finally {
      if (bgFileInputRef.current) {
        bgFileInputRef.current.value = ''
      }
    }
  }

  // 选择背景图片
  const handleSelectBackground = (imageUrl: string) => {
    setSceneryBackground(imageUrl)
    setTipMessage('背景图片已设置')
    setTipOpen(true)
  }

  // 保存游戏记录
  useEffect(() => {
    if (gameState.isGameOver && user && gameState.moves.length > 0) {
      saveGame(user.id)
    }
  }, [gameState.isGameOver, gameState.moves, user, saveGame])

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
            {t('game.title')}
          </h1>
          <p className="text-xl text-amber-700">
            {gameSettings.mode === 'ai' ? `${t('game.ai')} - ${t(`common.difficulty.${gameSettings.difficulty}`)}` : t('game.pvp')}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {/* 游戏信息 */}
          <div className="xl:col-span-1 space-y-4">
            {/* 计时器 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <ScrollContainer title={t('game.timer')} icon={<Clock className="w-5 h-5" />}> 
                <div className="space-y-4">
                  {/* 黑方（玩家） */}
                  <div className={`p-3 rounded-lg border-2 ${
                    gameState.currentPlayer === 'black' && !isAIThinking
                      ? 'border-gray-700 bg-gradient-to-r from-gray-800 to-black text-white' 
                      : 'border-gray-300 bg-gradient-to-r from-white to-gray-100'
                  }`}>
                    <div className="flex justify-between items-center">
                      <span className={gameState.currentPlayer === 'black' && !isAIThinking ? 'text-white' : 'text-gray-900'}>
                        {t('game.black')} {gameSettings.mode === 'ai' ? `(${t('game.player')})` : ''}
                      </span>
                      <span className={`font-mono text-lg font-bold ${
                        gameState.currentPlayer === 'black' && !isAIThinking ? 'text-white' : 'text-gray-900'
                      }`}>
                        {formatTime(timeLeft.black)}
                      </span>
                    </div>
                  </div>
                  
                  {/* 白方（AI或玩家） */}
                  <div className={`p-3 rounded-lg border-2 relative ${
                    gameState.currentPlayer === 'white' && !isAIThinking
                      ? 'border-gray-700 bg-gradient-to-r from-gray-800 to-black text-white' 
                      : 'border-gray-300 bg-gradient-to-r from-white to-gray-100'
                  }`}>
                    <div className="flex justify-between items-center">
                      <span className={gameState.currentPlayer === 'white' && !isAIThinking ? 'text-white' : 'text-gray-900'}>
                        {t('game.white')} {gameSettings.mode === 'ai' ? `(${t('game.ai')})` : ''}
                      </span>
                      <span className={`font-mono text-lg font-bold ${
                        gameState.currentPlayer === 'white' && !isAIThinking ? 'text-white' : 'text-gray-900'
                      }`}>
                        {formatTime(timeLeft.white)}
                      </span>
                    </div>
                    
                    {/* AI思考指示器 */}
                    {isAIThinking && gameState.currentPlayer === 'white' && gameSettings.mode === 'ai' && (
                      <div className="absolute top-1/2 right-3 transform -translate-y-1/2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          <Brain className="w-5 h-5 text-amber-600" />
                        </motion.div>
                      </div>
                    )}
                  </div>
                  
                  {/* AI思考状态提示 - 始终渲染但控制可见性以避免布局抖动 */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isAIThinking ? 1 : 0 }}
                    className="text-center text-sm text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200 h-[40px] flex items-center justify-center transition-opacity duration-200"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Brain className="w-4 h-4" />
                      <span>{t('game.aiThinking')}</span>
                    </div>
                  </motion.div>
                </div>
              </ScrollContainer>
            </motion.div>

            {/* 游戏控制 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <GameControls
                onUndo={handleUndo}
                onResign={handleResign}
                onDraw={handleDraw}
                onPause={handlePause}
                onSave={handleSave}
                onImport={() => fileInputRef.current?.click()}
                canUndo={gameState.moves.length > 0}
                isGameOver={gameState.isGameOver}
                isPaused={isPaused}
                currentPlayer={gameState.currentPlayer}
                isAIThinking={isAIThinking}
              />
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".json" 
                onChange={handleImport} 
              />
            </motion.div>

            {/* 对局信息 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <ScrollContainer title={t('game.info')} icon={<Crown className="w-5 h-5" />}>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-amber-700">{t('game.totalMoves')}</span>
                    <span className="font-semibold text-amber-900">{gameState.moves.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-700">{t('game.currentTurn')}</span>
                    <span className="font-semibold text-amber-900">
                      {gameState.currentPlayer === 'black' ? '黑方' : '白方'}
                    </span>
                  </div>
                  {gameState.winner && (
                    <div className="flex justify-between">
                      <span className="text-amber-700">{t('game.winner')}</span>
                      <span className="font-semibold text-amber-900">
                        {gameState.winner === 'black' ? '黑方' : '白方'}
                      </span>
                    </div>
                  )}
                </div>
              </ScrollContainer>
            </motion.div>

            {/* 自定义背景 - 仅在随机风景主题下显示 */}
            {currentTheme === 'scenery' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
              >
              <ScrollContainer title="自定义背景" icon={<Image className="w-5 h-5" />} subtitle="仅随机风景主题">
                <div className="space-y-3">
                  {/* 上传按钮 */}
                  <input
                    ref={bgFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBgUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => bgFileInputRef.current?.click()}
                    className="btn-themed btn-themed-primary w-full"
                  >
                    <Upload className="w-4 h-4" />
                    <span>上传背景图片</span>
                  </button>

                  {/* 错误提示 */}
                  {bgUploadError && (
                    <div className="text-red-600 text-sm text-center">{bgUploadError}</div>
                  )}

                  {/* 自定义图片列表 */}
                  {customImages.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-amber-700 text-sm">我的图片 ({customImages.length})</span>
                        <button
                          onClick={() => {
                            localStorage.removeItem('gomoku_custom_scenery_images')
                            localStorage.removeItem('gomoku_current_scenery_bg')
                            setCustomImages([])
                            setTipMessage('已清空自定义背景')
                            setTipOpen(true)
                          }}
                          className="text-xs text-red-600 hover:text-red-700"
                        >
                          清空全部
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {customImages.map((img, index) => (
                          <div key={`bg-${index}`} className="relative group">
                            <img
                              src={img}
                              alt={`背景${index + 1}`}
                              className="w-full h-16 object-cover rounded-lg cursor-pointer border-2 border-transparent hover:border-amber-400 transition-all"
                              onClick={() => handleSelectBackground(img)}
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                const images = getCustomImages()
                                images.splice(index, 1)
                                localStorage.setItem('gomoku_custom_scenery_images', JSON.stringify(images))
                                setCustomImages([...images])
                              }}
                              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </ScrollContainer>
            </motion.div>
            )}
          </div>

          {/* 棋盘 */}
          <div className="xl:col-span-3">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="flex justify-center"
            >
              <GameBoard
                board={gameState.board}
                onCellClick={handleCellClick}
                lastMove={gameState.moves[gameState.moves.length - 1]?.position}
                disabled={isPaused || gameState.isGameOver || isAIThinking}
              />
            </motion.div>
          </div>
        </div>

        {/* 游戏结束提示 */}
        {gameState.isGameOver && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-8 rounded-2xl shadow-2xl border-4 border-amber-200 text-center max-w-md">
              <div className="text-6xl mb-4">👑</div>
              <h2 className="text-3xl font-bold text-amber-900 mb-4" style={{ fontFamily: 'KaiTi, serif' }}>
                {t('game.over')}
              </h2>
              <p className="text-xl text-amber-700 mb-6">
                {gameState.winner === 'black' ? t('game.blackWin') : t('game.whiteWin')}
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <button
                  onClick={() => window.location.reload()}
                  className="btn-themed btn-themed-primary"
                >
                  {t('game.playAgain')}
                </button>
                <button
                  onClick={() => window.location.href = '/lobby'}
                  className="btn-themed btn-themed-secondary"
                >
                  {t('game.backToLobby')}
                </button>
                <button
                  onClick={() => { handleSave() }}
                  className="btn-themed btn-themed-primary"
                >
                  {t('game.save')}
                </button>
              </div>
            </div>
          </motion.div>
        )}
        {tipOpen && (
          <Modal open={tipOpen} title={t('common.tip')} message={tipMessage} onClose={() => setTipOpen(false)} />
        )}
        {confirmOpen && (
          <Modal 
            open={confirmOpen} 
            title={t('common.tip')} 
            message={confirmMessage} 
            onClose={() => { setConfirmOpen(false); setConfirmKind(null) }}
            onConfirm={() => {
              if (confirmKind === 'resign') {
                setIsPaused(true)
              } else if (confirmKind === 'draw') {
                setTipMessage(t('game.drawRequested'))
                setTipOpen(true)
              }
              setConfirmOpen(false)
              setConfirmKind(null)
            }}
            confirmText={t('controls.confirm') || '确定'}
            cancelText={t('controls.cancel') || '取消'}
          />
        )}
      </div>
    </div>
  )
}
