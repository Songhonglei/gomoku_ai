import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ScrollContainerProps {
  children: React.ReactNode
  className?: string
  title?: string
  subtitle?: string
  icon?: React.ReactNode
}

export default function ScrollContainer({
  children,
  className,
  title,
  subtitle,
  icon
}: ScrollContainerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "relative rounded-2xl border-2 h-full overflow-hidden shadow-elevated",
        // 基础样式，会被主题CSS覆盖
        "scroll-container-base",
        className
      )}
    >
      {/* 纸张纹理层 */}
      <div className="absolute inset-0 texture-paper opacity-80 pointer-events-none"></div>

      {/* 卷轴轴杆 (上) */}
      <div className="absolute -top-3 left-2 right-2 h-6 scroll-container-rod shadow-md z-20 flex items-center justify-center overflow-hidden">
        <div className="w-full h-[1px] bg-white/20 absolute top-1"></div>
      </div>

      {/* 卷轴轴杆 (下) */}
      <div className="absolute -bottom-3 left-2 right-2 h-6 scroll-container-rod shadow-md z-20 flex items-center justify-center overflow-hidden">
        <div className="w-full h-[1px] bg-white/20 absolute top-1"></div>
      </div>

      {/* 内容区域 */}
      <div className="relative z-10 p-8 pt-10 pb-10 flex flex-col h-full">
        {/* 装饰角花 */}
        <div className="absolute top-4 left-4 w-8 h-8 scroll-container-corner border-l-2 border-t-2 rounded-tl-xl"></div>
        <div className="absolute top-4 right-4 w-8 h-8 scroll-container-corner border-r-2 border-t-2 rounded-tr-xl"></div>
        <div className="absolute bottom-4 left-4 w-8 h-8 scroll-container-corner border-l-2 border-b-2 rounded-bl-xl"></div>
        <div className="absolute bottom-4 right-4 w-8 h-8 scroll-container-corner border-r-2 border-b-2 rounded-br-xl"></div>

        {title && (
          <div className="text-center mb-8 relative">
            <div className="flex items-center justify-center gap-3 mb-2">
              {icon && <div className="scroll-container-icon">{icon}</div>}
              <h2 className="text-3xl font-bold scroll-container-title tracking-widest">
                {title}
              </h2>
            </div>
            {subtitle && (
              <p className="scroll-container-subtitle text-lg font-medium tracking-wide">{subtitle}</p>
            )}
            {/* 分隔线 */}
            <div className="w-16 h-1 scroll-container-divider mx-auto mt-4 rounded-full"></div>
          </div>
        )}
        <div className="flex-1">
          {children}
        </div>
      </div>
    </motion.div>
  )
}
