import { useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GamePiece from './ui/GamePiece'
import { Player, Position } from '@/types/game'

interface GameBoardProps {
  board: (Player | null)[][]
  onCellClick: (row: number, col: number) => void
  lastMove?: Position
  winningLine?: Position[]
  disabled?: boolean
}

export default function GameBoard({ 
  board, 
  onCellClick, 
  lastMove, 
  winningLine = [],
  disabled = false 
}: GameBoardProps) {
  const lineColor = 'var(--board-line-color)'
  const gridStyle: React.CSSProperties = {
    backgroundImage: `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`,
    backgroundSize: 'calc(100% / 15) 100%, 100% calc(100% / 15)',
    backgroundPosition: 'calc(100% / 30) 0, 0 calc(100% / 30)'
  }

  const isWinningCell = useCallback((row: number, col: number) => {
    return winningLine.some(pos => pos.row === row && pos.col === col)
  }, [winningLine])

  const isLastMove = useCallback((row: number, col: number) => {
    return lastMove?.row === row && lastMove?.col === col
  }, [lastMove])

  const handleCellClick = (row: number, col: number) => {
    if (!disabled && !board[row][col]) {
      onCellClick(row, col)
    }
  }

  return (
    <div className="relative w-full max-w-3xl mx-auto">
      {/* 棋盘整体容器 */}
      <div className="relative p-4 md:p-8 rounded-lg shadow-elevated texture-wood border-8 border-[#b58863]">
        {/* 内部光影 */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-black/10 pointer-events-none"></div>
        
        {/* 棋盘区域 */}
        <div className="relative aspect-square rounded-sm overflow-hidden">
          <div className="absolute inset-6 border-2 border-amber-900/80" style={gridStyle}></div>
          <div className="absolute inset-6 z-[5] grid pointer-events-none" style={{ gridTemplateColumns: 'repeat(15, 1fr)', gridTemplateRows: 'repeat(15, 1fr)' }}>
            {Array.from({ length: 15 }).map((_, r) => (
              Array.from({ length: 15 }).map((_, c) => {
                const isStar = (r === 7 && c === 7) || ((r === 3 || r === 11) && (c === 3 || c === 11))
                return isStar ? (
                  <div key={`star-${r}-${c}`} className="relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-amber-900 rounded-full"></div>
                  </div>
                ) : (
                  <div key={`star-${r}-${c}`}></div>
                )
              })
            ))}
          </div>
          <div className="absolute inset-6 z-10 grid" style={{ gridTemplateColumns: 'repeat(15, 1fr)', gridTemplateRows: 'repeat(15, 1fr)' }}>
            {board.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <div
                  key={`cell-${rowIndex}-${colIndex}`}
                  className="relative cursor-pointer"
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                >
                  
                  {isWinningCell(rowIndex, colIndex) && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute inset-0 bg-red-500/20"
                    />
                  )}
                  <AnimatePresence>
                    {cell && (
                      <motion.div
                        initial={{ scale: 1.2, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <div className="w-[96%] h-[96%] relative">
                           <GamePiece 
                             color={cell} 
                             size="xl" 
                             className="w-full h-full shadow-lg" 
                           />
                           {isLastMove(rowIndex, colIndex) && (
                             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white/50 shadow-[0_0_10px_rgba(255,0,0,0.8)]"></div>
                           )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
