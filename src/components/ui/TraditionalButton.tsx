import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface TraditionalButtonProps {
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'accent'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  disabled?: boolean
  fullWidth?: boolean
  tone?: 'light' | 'normal' | 'dark'
}

export default function TraditionalButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className,
  disabled = false,
  fullWidth = false,
  tone = 'normal',
}: TraditionalButtonProps) {
  const variants = {
    primary: "btn-themed btn-themed-primary",
    secondary: "btn-themed btn-themed-secondary",
    accent: "btn-themed btn-themed-primary",
  }

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-6 py-2.5 text-base",
    lg: "px-8 py-3.5 text-lg"
  }

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02, translateY: disabled ? 0 : -2 }}
      whileTap={{ scale: disabled ? 1 : 0.98, translateY: 0 }}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "relative font-bold rounded-lg transition-all duration-200 border-b-4 active:border-b-0 active:translate-y-1",
        "flex items-center justify-center gap-2",
        "before:absolute before:inset-0 before:rounded-lg before:bg-white/10 before:opacity-0 hover:before:opacity-100 before:transition-opacity",
        variants[variant],
        sizes[size],
        fullWidth ? "w-full" : "w-auto",
        disabled && "opacity-50 cursor-not-allowed grayscale border-b-0 translate-y-1",
        className
      )}
    >
      {/* 装饰纹理 */}
      <div className="absolute inset-0 rounded-lg opacity-10 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')] pointer-events-none mix-blend-overlay"></div>
      
      {/* 内容 */}
      <span className="relative z-10 flex items-center justify-center gap-2 title-cn tracking-wide whitespace-nowrap">
        {children}
      </span>
    </motion.button>
  )
}
