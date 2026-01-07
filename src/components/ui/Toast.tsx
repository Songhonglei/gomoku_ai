import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'

interface ToastProps {
  open: boolean
  message: string
  type?: 'success' | 'error' | 'info'
  duration?: number
  placement?: 'fixed' | 'inline'
  containerClassName?: string
  className?: string
  onClose: () => void
}

export default function Toast({
  open,
  message,
  type = 'info',
  duration = 3000,
  placement = 'fixed',
  containerClassName,
  className,
  onClose,
}: ToastProps) {
  useEffect(() => {
    if (open && duration > 0) {
      const timer = setTimeout(() => {
        onClose()
      }, duration)
      return () => clearTimeout(timer)
    }
  }, [open, duration, onClose])

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-600" />
      default:
        return <Info className="w-5 h-5 text-amber-600" />
    }
  }

  const getStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-900'
      case 'error':
        return 'bg-red-50 border-red-200 text-red-900'
      default:
        return 'bg-amber-50 border-amber-200 text-amber-900'
    }
  }

  const wrapperClass =
    placement === 'fixed'
      ? 'fixed bottom-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none'
      : 'w-full'

  return (
    <AnimatePresence>
      {open && (
        <div className={`${wrapperClass}${containerClassName ? ` ${containerClassName}` : ''}`}>
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`${
              placement === 'fixed' ? 'pointer-events-auto min-w-[300px] max-w-md' : 'w-full'
            } flex items-center gap-3 px-4 py-3 rounded-lg border-2 shadow-lg ${getStyles()}${
              className ? ` ${className}` : ''
            }`}
          >
            {getIcon()}
            <p className="flex-1 text-sm font-medium">{message}</p>
            <button
              onClick={onClose}
              className="text-current opacity-60 hover:opacity-100 transition-opacity"
              aria-label="关闭"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
