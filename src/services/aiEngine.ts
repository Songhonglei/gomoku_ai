import { Player, Position, GameDifficulty } from '@/types/game'

const BOARD_SIZE = 15

// 棋型权重配置
const SCORES = {
  ONE: 10,
  TWO: 100,
  THREE: 1000,
  FOUR: 10000,
  FIVE: 100000,
  BLOCKED_ONE: 1,
  BLOCKED_TWO: 10,
  BLOCKED_THREE: 100,
  BLOCKED_FOUR: 1000
}

export class AIEngine {
  private difficulty: GameDifficulty

  constructor(difficulty: GameDifficulty) {
    this.difficulty = difficulty
  }

  // 获取最佳落子位置 - 使用评分启发式算法（极速且智能）
  public getBestMove(board: (Player | null)[][], aiPlayer: Player): Position {
    // 如果棋盘为空，直接下天元
    if (this.isBoardEmpty(board)) {
      return { row: 7, col: 7 }
    }

    const humanPlayer = aiPlayer === 'black' ? 'white' : 'black'
    let bestScore = -Infinity
    let bestMoves: Position[] = []

    // 遍历所有空位进行评分
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (board[r][c] !== null) continue

        // 剪枝：只计算周围2格内有子的空位
        if (!this.hasNeighbor(board, r, c, 2)) continue

        // 计算当前位置的得分
        const attackScore = this.evaluatePoint(board, r, c, aiPlayer) // 进攻分
        const defenseScore = this.evaluatePoint(board, r, c, humanPlayer) // 防守分

        // 根据难度调整攻防权重
        let totalScore = 0
        if (this.difficulty === 'easy') {
          // 简单模式：随机性大，防守弱
          totalScore = attackScore + defenseScore * 0.5 + Math.random() * 100
        } else if (this.difficulty === 'medium') {
          // 中等模式：均衡
          totalScore = attackScore + defenseScore
        } else {
          // 困难模式：更激进的防守与进攻，且如果必杀则优先
          if (attackScore >= SCORES.FIVE) totalScore = Infinity // 必胜
          else if (defenseScore >= SCORES.FIVE) totalScore = Infinity - 1 // 必防
          else totalScore = attackScore * 1.2 + defenseScore // 略微偏向进攻
        }

        if (totalScore > bestScore) {
          bestScore = totalScore
          bestMoves = [{ row: r, col: c }]
        } else if (totalScore === bestScore) {
          bestMoves.push({ row: r, col: c })
        }
      }
    }

    // 从最佳点中随机选择一个（增加变化性）
    return bestMoves.length > 0 
      ? bestMoves[Math.floor(Math.random() * bestMoves.length)] 
      : { row: 7, col: 7 }
  }

  // 评估某个点在某一方落子后的价值
  private evaluatePoint(board: (Player | null)[][], row: number, col: number, player: Player): number {
    let score = 0
    // 四个方向：横、竖、左斜、右斜
    const directions = [[0, 1], [1, 0], [1, 1], [1, -1]]

    for (const [dx, dy] of directions) {
      score += this.evaluateLine(board, row, col, dx, dy, player)
    }
    return score
  }

  // 评估单条线上的棋型
  private evaluateLine(board: (Player | null)[][], row: number, col: number, dx: number, dy: number, player: Player): number {
    let count = 1 // 当前落子算1个
    let blockedBefore = false
    let blockedAfter = false

    // 向前检查
    let i = 1
    while (true) {
      const r = row + i * dx
      const c = col + i * dy
      if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) {
        blockedAfter = true
        break
      }
      if (board[r][c] === player) {
        count++
      } else if (board[r][c] === null) {
        break
      } else {
        blockedAfter = true
        break
      }
      i++
    }

    // 向后检查
    i = 1
    while (true) {
      const r = row - i * dx
      const c = col - i * dy
      if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) {
        blockedBefore = true
        break
      }
      if (board[r][c] === player) {
        count++
      } else if (board[r][c] === null) {
        break
      } else {
        blockedBefore = true
        break
      }
      i++
    }

    // 根据棋型计分
    if (count >= 5) return SCORES.FIVE // 成五
    if (blockedBefore && blockedAfter) return 0 // 死棋

    if (count === 4) {
      if (!blockedBefore && !blockedAfter) return SCORES.FOUR // 活四
      return SCORES.BLOCKED_FOUR // 冲四
    }

    if (count === 3) {
      if (!blockedBefore && !blockedAfter) return SCORES.THREE // 活三
      return SCORES.BLOCKED_THREE // 眠三
    }

    if (count === 2) {
      if (!blockedBefore && !blockedAfter) return SCORES.TWO // 活二
      return SCORES.BLOCKED_TWO // 眠二
    }

    return SCORES.ONE
  }

  // 辅助：判断周围是否有棋子
  private hasNeighbor(board: (Player | null)[][], row: number, col: number, distance: number): boolean {
    for (let r = row - distance; r <= row + distance; r++) {
      for (let c = col - distance; c <= col + distance; c++) {
        if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) continue
        if (board[r][c] !== null) return true
      }
    }
    return false
  }

  // 辅助：判断棋盘是否为空
  private isBoardEmpty(board: (Player | null)[][]): boolean {
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (board[r][c] !== null) return false
      }
    }
    return true
  }
}
