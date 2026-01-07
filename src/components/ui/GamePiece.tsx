import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface GamePieceProps {
  color: 'black' | 'white'
  size?: 'sm' | 'md' | 'lg' | 'xl' | '3xl'
  isAnimated?: boolean
  className?: string
  onClick?: () => void
}

export default function GamePiece({
  color,
  size = 'md',
  isAnimated = false,
  className,
  onClick
}: GamePieceProps) {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
    '3xl': 'w-[576px] h-[576px]'
  }

  // 使用基础样式，让CSS主题通过类名覆盖
  const piece = (
    <div
      className={cn(
        'rounded-full',
        sizeClasses[size],
        'relative cursor-pointer transform transition-transform hover:scale-105',
        // 基础样式，会被主题CSS覆盖
        'game-piece-base',
        `game-piece-${color}`,
        className
      )}
      onClick={onClick}
    >
      {/* 额外的光泽增强 - 使用主题类名控制 */}
      <div className={`absolute top-[22%] left-[22%] w-[18%] h-[18%] blur-[1px] rounded-full game-piece-highlight-${color}`}></div>
    </div>
  )

  if (isAnimated) {
    return (
      <motion.div
        initial={{ scale: 0, rotate: 180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{
          type: "spring",
          stiffness: 260,
          damping: 20
        }}
      >
        {piece}
      </motion.div>
    )
  }

  return piece
}
