export type Player = 'black' | 'white'
export type GameMode = 'pvp' | 'ai'
export type GameDifficulty = 'easy' | 'medium' | 'hard'
export type GameResult = 'win' | 'lose' | 'draw'

export interface Position {
  row: number
  col: number
}

export interface Move {
  position: Position
  player: Player
  timestamp: number
}

export interface GameState {
  board: (Player | null)[][]
  currentPlayer: Player
  winner: Player | null
  isGameOver: boolean
  moves: Move[]
  blackTime: number
  whiteTime: number
  gameStartTime: number | null
}

export interface GameSettings {
  mode: GameMode
  difficulty?: GameDifficulty
  timeLimit: number // 秒
  allowUndo: boolean
}

export interface GameRecord {
  id: string
  userId: string
  gameType: GameMode
  difficulty?: GameDifficulty
  result: GameResult
  totalMoves: number
  startedAt: string
  endedAt: string
  moves: Move[]
}