import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface TraditionalCardProps {
  children: React.ReactNode
  className?: string
  title?: string
  subtitle?: string
  icon?: React.ReactNode
}

export default function TraditionalCard({ 
  children, 
  className, 
  title, 
  subtitle,
  icon
}: TraditionalCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative rounded-xl shadow-elevated overflow-hidden texture-paper",
        "border-2 border-amber-200",
        className
      )}
    >
      {/* 内部光泽 */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-amber-100/20 pointer-events-none"></div>
      
      {/* 顶部装饰条 - 云纹 */}
      <div className="absolute top-0 left-0 right-0 h-2 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSI4IiB2aWV3Qm94PSIwIDAgMjAgOCI+PHBhdGggZD0iTTAgMGgyMHYySDB6IiBmaWxsPSIjZmZiMzAwIiBmaWxsLW9wYWNpdHk9IjAuNSIvPjwvc3ZnPg==')] opacity-30"></div>

      {/* 内容区域 */}
      <div className="relative z-10">
        {(title || icon) && (
          <div className="p-6 pb-4 border-b border-amber-200/50">
            <div className="flex items-center space-x-4">
              {icon && (
                <div className="text-amber-700 p-2 bg-amber-100/50 rounded-lg shadow-inner-soft">
                  {icon}
                </div>
              )}
              <div>
                {title && (
                  <h3 className="text-xl font-bold text-amber-900 title-cn tracking-wide text-shadow">
                    {title}
                  </h3>
                )}
                {subtitle && (
                  <p className="text-amber-700/80 text-sm mt-0.5 font-medium">{subtitle}</p>
                )}
              </div>
            </div>
          </div>
        )}
        
        <div className={cn("p-6", title && "pt-4")}>
          {children}
        </div>
      </div>

      {/* 精细角落装饰 - 回纹 */}
      <div className="absolute top-0 left-0 w-8 h-8 border-l-2 border-t-2 border-amber-400/50 rounded-tl-lg pointer-events-none"></div>
      <div className="absolute top-0 right-0 w-8 h-8 border-r-2 border-t-2 border-amber-400/50 rounded-tr-lg pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-8 h-8 border-l-2 border-b-2 border-amber-400/50 rounded-bl-lg pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-8 h-8 border-r-2 border-b-2 border-amber-400/50 rounded-br-lg pointer-events-none"></div>
      
      {/* 内角点缀 */}
      <div className="absolute top-2 left-2 w-1 h-1 bg-amber-400/50 rounded-full"></div>
      <div className="absolute top-2 right-2 w-1 h-1 bg-amber-400/50 rounded-full"></div>
      <div className="absolute bottom-2 left-2 w-1 h-1 bg-amber-400/50 rounded-full"></div>
      <div className="absolute bottom-2 right-2 w-1 h-1 bg-amber-400/50 rounded-full"></div>
    </motion.div>
  )
}