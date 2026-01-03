import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import NavigationHeader from '@/components/ui/NavigationHeader'
import ScrollContainer from '@/components/ui/ScrollContainer'
import GameBoard from '@/components/GameBoard'
import { Player, Move } from '@/types/game'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/authStore'
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react'
type RawMove = {
  row?: number
  col?: number
  player?: Player
  color?: Player
  position?: { row?: number; col?: number }
  timestamp?: number
}

export default function Replay() {
  const { t } = useTranslation()
  const { user, isAuthenticated } = useAuthStore()
  const [games, setGames] = useState<Array<{ id: string; result: string; total_moves: number; started_at: string; ended_at: string; game_type: string; difficulty: string | null }>>([])
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null)
  const [moves, setMoves] = useState<Move[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [playSpeed, setPlaySpeed] = useState(1)
  const [importError, setImportError] = useState<string | null>(null)
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null)
  const [playError, setPlayError] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated || !user) return
    ;(async () => {
      const { data } = await supabase
        .from('games')
        .select('id,result,total_moves,started_at,ended_at,game_type,difficulty')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      setGames(data || [])
    })()
  }, [isAuthenticated, user])

  useEffect(() => {
    if (!selectedGameId) return
    ;(async () => {
      const { data } = await supabase
        .from('game_moves')
        .select('move_number,row,col,piece_color,move_time')
        .eq('game_id', selectedGameId)
        .order('move_number', { ascending: true })
      const mapped: Move[] = (data || []).map((d: { row: number; col: number; piece_color: Player; move_time: string }) => ({
        position: { row: d.row, col: d.col },
        player: d.piece_color,
        timestamp: new Date(d.move_time).getTime(),
      }))
      setMoves(mapped)
      setCurrentStep(0)
      setPlaying(false)
    })()
  }, [selectedGameId])

  useEffect(() => {
    if (!playing) return
    if (currentStep >= moves.length) {
      setPlaying(false)
      return
    }
    const timer = setTimeout(() => setCurrentStep((s) => Math.min(s + 1, moves.length)), 1000 / playSpeed)
    return () => clearTimeout(timer)
  }, [playing, currentStep, moves.length, playSpeed])

  const board = useMemo(() => {
    const size = 15
    const b: (Player | null)[][] = Array(size)
      .fill(null)
      .map(() => Array(size).fill(null))
    for (let i = 0; i < currentStep; i++) {
      const m = moves[i]
      b[m.position.row][m.position.col] = m.player
    }
    return b
  }, [moves, currentStep])

  const onSkipBack = () => setCurrentStep((s) => Math.max(s - 1, 0))
  const onSkipForward = () => setCurrentStep((s) => Math.min(s + 1, moves.length))
  const validateMoves = () => {
    const size = 15
    let invalid = 0
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i]
      const r = m.position.row
      const c = m.position.col
      const p = m.player
      if (r < 0 || r >= size || c < 0 || c >= size) invalid++
      if (p !== 'black' && p !== 'white') invalid++
    }
    return invalid
  }

  const onPlayPause = () => {
    setPlayError(null)
    if (moves.length === 0) {
      setPlayError('没有可播放的棋谱')
      return
    }
    const invalid = validateMoves()
    if (invalid > 0) {
      setPlayError(`棋谱包含 ${invalid} 处异常，已忽略无效步`) 
    }
    setPlaying((p) => !p)
  }
  const onReset = () => {
    setPlaying(false)
    setCurrentStep(0)
  }

  const onImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null)
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const json = JSON.parse(text)

      let sourceMoves: RawMove[] | undefined
      if (Array.isArray(json)) {
        sourceMoves = json as RawMove[]
      } else if (Array.isArray(json?.gameState?.moves)) {
        sourceMoves = json.gameState.moves as RawMove[]
      } else if (Array.isArray(json?.moves)) {
        sourceMoves = json.moves as RawMove[]
      }

      if (!sourceMoves || !Array.isArray(sourceMoves)) throw new Error('invalid format')

      const mapped: Move[] = sourceMoves.map((m: RawMove) => ({
        position: {
          row: Number(m.row ?? m.position?.row),
          col: Number(m.col ?? m.position?.col)
        },
        player: (m.player ?? m.color) as Player,
        timestamp: Number(m.timestamp ?? Date.now())
      }))

      setMoves(mapped)
      setSelectedGameId(null)
      setCurrentStep(0)
      setPlaying(false)
      setSelectedFileName(file.name)
    } catch {
      setImportError('导入失败：请提供合法的JSON棋谱数组')
    } finally {
      e.target.value = ''
    }
  }

  const resetImportedFile = () => {
    setSelectedFileName(null)
    setMoves([])
    setCurrentStep(0)
    setPlaying(false)
    setSelectedGameId(null)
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
            {t('replay.title')}
          </h1>
          <p className="text-xl text-amber-700">
            {t('replay.subtitle')}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 回放控制 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-1"
          >
            <ScrollContainer title={t('replay.control')}>
              <div className="space-y-6">
                {/* 进度条 */}
                <div>
                  <label className="block text-amber-700 text-sm font-medium mb-2">对局进度</label>
                  <div className="w-full bg-amber-200 rounded-full h-2 mb-2">
                    <div className="bg-amber-600 h-2 rounded-full" style={{ width: `${moves.length ? (currentStep / moves.length) * 100 : 0}%` }}></div>
                  </div>
                  <div className="flex justify-between text-sm text-amber-600">
                    <span>第 {currentStep} 手</span>
                    <span>共 {moves.length} 手</span>
                  </div>
                </div>

                {/* 控制按钮 */}
                <div className="flex justify-center space-x-3">
                  <button onClick={onSkipBack} className="p-3 bg-amber-100 hover:bg-amber-200 rounded-lg border border-amber-300 transition-colors">
                    <SkipBack className="w-5 h-5 text-amber-700" />
                  </button>
                  <button onClick={onPlayPause} className="p-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors">
                    {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>
                  <button onClick={onSkipForward} className="p-3 bg-amber-100 hover:bg-amber-200 rounded-lg border border-amber-300 transition-colors">
                    <SkipForward className="w-5 h-5 text-amber-700" />
                  </button>
                  <button onClick={onReset} className="p-3 bg-amber-100 hover:bg-amber-200 rounded-lg border border-amber-300 transition-colors">
                    <RotateCcw className="w-5 h-5 text-amber-700" />
                  </button>
                </div>

                {/* 播放速度 */}
                <div>
                  <label className="block text-amber-700 text-sm font-medium mb-2">播放速度</label>
                  <select value={playSpeed} onChange={(e) => setPlaySpeed(Number(e.target.value))} className="w-full p-3 bg-white border border-amber-300 rounded-lg text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500">
                    <option value={0.5}>0.5x</option>
                    <option value={1}>1x</option>
                    <option value={2}>2x</option>
                    <option value={4}>4x</option>
                  </select>
                </div>
              <div>
                <label className="block text-amber-700 text-sm font-medium mb-2">导入棋局（JSON）</label>
                <input type="file" accept="application/json" onChange={onImportFile} className="w-full p-3 bg-white border border-amber-300 rounded-lg text-amber-900" />
                {selectedFileName && (
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sm text-amber-700/70">已选择：{selectedFileName}</span>
                    <button onClick={resetImportedFile} className="text-sm text-amber-600 hover:text-amber-800 underline">重置</button>
                  </div>
                )}
                {importError && (
                  <div className="mt-2 text-sm text-red-600">{importError}</div>
                )}
                <div className="mt-2 text-amber-600 text-sm">格式：[{`{ row, col, player, timestamp }`}]</div>
              </div>
              </div>
            </ScrollContainer>
          </motion.div>

          {/* 棋盘区域 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2"
          >
            <ScrollContainer title={t('replay.board')}>
              <div className="aspect-square">
                <GameBoard board={board} onCellClick={() => {}} disabled={true} />
              </div>
            </ScrollContainer>
          </motion.div>
        </div>

        {/* 对局列表 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <ScrollContainer title={t('replay.myGames')}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {games.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setSelectedGameId(g.id)}
                  className={`p-4 rounded-xl border transition ${selectedGameId === g.id ? 'border-amber-600 bg-amber-50' : 'border-amber-300 bg-white hover:bg-amber-50'}`}
                >
                  <div className="flex justify-between text-amber-800">
                    <span>{g.game_type === 'ai' ? 'AI对局' : '双人对局'}{g.difficulty ? ` · ${g.difficulty}` : ''}</span>
                    <span className="font-semibold">{g.result === 'win' ? '胜' : g.result === 'lose' ? '负' : '和'}</span>
                  </div>
                  <div className="text-sm text-amber-600 mt-2">
                    共 {g.total_moves} 手 · {new Date(g.started_at).toLocaleString()}
                  </div>
                </button>
              ))}
              {games.length === 0 && (
                <div className="col-span-full text-center text-amber-700">暂无对局记录</div>
              )}
            </div>
          </ScrollContainer>
        </motion.div>
        {playError && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-2xl shadow-2xl border-4 border-amber-200 max-w-md w-full">
              <h3 className="text-2xl font-bold text-amber-900 mb-3" style={{ fontFamily: 'KaiTi, serif' }}>提示</h3>
              <p className="text-amber-800 mb-6">{playError}</p>
              <div className="text-right">
                <button onClick={() => setPlayError(null)} className="px-4 py-2 bg-amber-600 text-white rounded-lg">知道了</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
