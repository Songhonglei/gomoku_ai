import { create } from 'zustand'
import { GameState, Player, Position, Move, GameSettings } from '@/types/game'
import { supabase } from '@/lib/supabase'
import { AIEngine } from '@/services/aiEngine'

interface GameStore {
  gameState: GameState
  gameSettings: GameSettings
  isGameActive: boolean
  aiEngine: AIEngine | null
  isAIThinking: boolean
  initializeGame: (settings: GameSettings) => void
  makeMove: (position: Position) => boolean
  makeAIMove: () => Promise<void>
  undoMove: () => void
  resetGame: () => void
  loadGame: (state: GameState, settings: GameSettings) => void
  saveGame: (userId: string) => Promise<void>
}

const BOARD_SIZE = 15

const createEmptyBoard = (): (Player | null)[][] => {
  return Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null))
}

const initialGameState: GameState = {
  board: createEmptyBoard(),
  currentPlayer: 'black',
  winner: null,
  isGameOver: false,
  moves: [],
  blackTime: 0,
  whiteTime: 0,
  gameStartTime: null
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: initialGameState,
  gameSettings: {
    mode: 'pvp',
    timeLimit: 600, // 10分钟
    allowUndo: true
  },
  isGameActive: false,
  aiEngine: null,
  isAIThinking: false,

  initializeGame: (settings: GameSettings) => {
    const aiEngine = settings.mode === 'ai' && settings.difficulty ? 
      new AIEngine(settings.difficulty) : null
    
    set({
      gameSettings: settings,
      gameState: {
        ...initialGameState,
        gameStartTime: Date.now()
      },
      isGameActive: true,
      aiEngine,
      isAIThinking: false
    })
  },

  makeMove: (position: Position) => {
    const { gameState, gameSettings, aiEngine } = get()
    
    if (gameState.isGameOver || gameState.board[position.row][position.col]) {
      return false
    }

    const newBoard = gameState.board.map(row => [...row])
    newBoard[position.row][position.col] = gameState.currentPlayer

    const move: Move = {
      position,
      player: gameState.currentPlayer,
      timestamp: Date.now()
    }

    const newMoves = [...gameState.moves, move]
    const nextPlayer = gameState.currentPlayer === 'black' ? 'white' : 'black'

    // 检查获胜条件
    const winner = checkWinner(newBoard, position, gameState.currentPlayer)
    const isGameOver = !!winner

    set({
      gameState: {
        ...gameState,
        board: newBoard,
        currentPlayer: nextPlayer,
        winner,
        isGameOver,
        moves: newMoves
      }
    })

    // 如果是AI对战模式且游戏未结束，触发AI思考
    if (gameSettings.mode === 'ai' && aiEngine && !isGameOver && nextPlayer === 'white') {
      // 延迟一下让UI更新，然后AI开始思考
      setTimeout(() => {
        get().makeAIMove()
      }, 500)
    }

    return true
  },

  makeAIMove: async () => {
    const { gameState, aiEngine } = get()
    
    if (!aiEngine || gameState.isGameOver || gameState.currentPlayer !== 'white') {
      return
    }

    set({ isAIThinking: true })

    try {
      // AI思考时间
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const bestMove = aiEngine.getBestMove(gameState.board, 'white')
      
      if (bestMove) {
        const newBoard = gameState.board.map(row => [...row])
        newBoard[bestMove.row][bestMove.col] = 'white'

        const move: Move = {
          position: bestMove,
          player: 'white',
          timestamp: Date.now()
        }

        const newMoves = [...gameState.moves, move]
        const winner = checkWinner(newBoard, bestMove, 'white')
        const isGameOver = !!winner

        set({
          gameState: {
            ...gameState,
            board: newBoard,
            currentPlayer: 'black',
            winner,
            isGameOver,
            moves: newMoves
          },
          isAIThinking: false
        })
      }
    } catch (error) {
      console.error('AI move failed:', error)
      set({ isAIThinking: false })
    }
  },

  undoMove: () => {
    const { gameState } = get()
    
    if (gameState.moves.length === 0) return

    const lastMove = gameState.moves[gameState.moves.length - 1]
    const newBoard = gameState.board.map(row => [...row])
    newBoard[lastMove.position.row][lastMove.position.col] = null

    const newMoves = gameState.moves.slice(0, -1)
    const previousPlayer = lastMove.player

    set({
      gameState: {
        ...gameState,
        board: newBoard,
        currentPlayer: previousPlayer,
        winner: null,
        isGameOver: false,
        moves: newMoves
      }
    })
  },

  resetGame: () => {
    set({
      gameState: initialGameState,
      isGameActive: false
    })
  },

  loadGame: (state: GameState, settings: GameSettings) => {
    const aiEngine = settings.mode === 'ai' && settings.difficulty ? 
      new AIEngine(settings.difficulty) : null
    
    set({
      gameState: state,
      gameSettings: settings,
      isGameActive: !state.isGameOver,
      aiEngine,
      isAIThinking: false
    })
  },

  saveGame: async (userId: string) => {
    const { gameState, gameSettings } = get()
    
    if (!gameState.gameStartTime || gameState.moves.length === 0) return

    const result = gameState.winner === 'black' ? 'win' : 
                   gameState.winner === 'white' ? 'lose' : 'draw'

    // 映射为数据库的 snake_case 字段，并在 games 表写入摘要
    const gameRow = {
      user_id: userId,
      game_type: gameSettings.mode,
      difficulty: gameSettings.difficulty ?? null,
      result,
      total_moves: gameState.moves.length,
      started_at: new Date(gameState.gameStartTime).toISOString(),
      ended_at: new Date().toISOString(),
      game_state: {
        boardSize: BOARD_SIZE,
        lastWinner: gameState.winner,
      }
    }

    try {
      // 插入对局记录，并获取生成的 game_id
      const { data: inserted, error: gameError } = await supabase
        .from('games')
        .insert([gameRow])
        .select('id')

      if (gameError) throw gameError

      const gameId = inserted?.[0]?.id
      if (!gameId) throw new Error('Missing game id after insert')

      // 批量插入棋步到 game_moves
      const moveRows = gameState.moves.map((m, idx) => ({
        game_id: gameId,
        move_number: idx + 1,
        row: m.position.row,
        col: m.position.col,
        piece_color: m.player,
        move_time: new Date(m.timestamp).toISOString()
      }))

      const { error: movesError } = await supabase
        .from('game_moves')
        .insert(moveRows)

      if (movesError) throw movesError
    } catch (error) {
      console.error('Failed to save game:', error)
      throw error
    }
  }
}))

// 检查获胜条件
function checkWinner(board: (Player | null)[][], lastMove: Position, player: Player): Player | null {
  const directions = [
    [0, 1],   // 水平
    [1, 0],   // 垂直
    [1, 1],   // 对角线
    [1, -1]   // 反对角线
  ]

  for (const [dx, dy] of directions) {
    let count = 1
    
    // 向一个方向检查
    for (let i = 1; i < 5; i++) {
      const newRow = lastMove.row + i * dx
      const newCol = lastMove.col + i * dy
      
      if (newRow < 0 || newRow >= BOARD_SIZE || newCol < 0 || newCol >= BOARD_SIZE) break
      if (board[newRow][newCol] !== player) break
      
      count++
    }
    
    // 向相反方向检查
    for (let i = 1; i < 5; i++) {
      const newRow = lastMove.row - i * dx
      const newCol = lastMove.col - i * dy
      
      if (newRow < 0 || newRow >= BOARD_SIZE || newCol < 0 || newCol >= BOARD_SIZE) break
      if (board[newRow][newCol] !== player) break
      
      count++
    }
    
    if (count >= 5) {
      return player
    }
  }
  
  return null
}
