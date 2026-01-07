import { useEffect } from 'react'

interface ModalProps {
  open: boolean
  title?: string
  message?: string
  onClose: () => void
  onConfirm?: () => void
  confirmText?: string
  cancelText?: string
}

export default function Modal({ open, title, message, onClose, onConfirm, confirmText = '确定', cancelText = '取消' }: ModalProps) {
  // Handle Esc key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [open, onClose])

  if (!open) return null

  // Handle background click to close
  const handleBackgroundClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={handleBackgroundClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
    >
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-2xl shadow-2xl border-4 border-amber-200 max-w-md w-full">
        {title && (
          <h3 id="modal-title" className="text-2xl font-bold text-amber-900 mb-3" style={{ fontFamily: 'KaiTi, serif' }}>{title}</h3>
        )}
        {message && (
          <p className="text-amber-800 mb-6">{message}</p>
        )}
        <div className="text-right space-x-2">
          {onConfirm ? (
            <>
              <button onClick={onClose} className="px-4 py-2 bg-amber-100 text-amber-800 rounded-lg border-2 border-amber-300">{cancelText}</button>
              <button onClick={onConfirm} className="px-4 py-2 bg-amber-600 text-white rounded-lg">{confirmText}</button>
            </>
          ) : (
            <button onClick={onClose} className="px-4 py-2 bg-amber-600 text-white rounded-lg">知道了</button>
          )}
        </div>
      </div>
    </div>
  )
}
