import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useEffect } from 'react'

interface ProtectedRouteProps {
  children: React.ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, checkAuth, guestMode } = useAuthStore()

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  // Debug logging
  console.log('ProtectedRoute:', { isAuthenticated, isLoading, guestMode })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-100 to-orange-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-amber-700">加载中...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated && !guestMode) {
    console.log('ProtectedRoute: Redirecting to auth - not authenticated and not guest mode')
    return <Navigate to="/auth" replace />
  }

  console.log('ProtectedRoute: Allowing access')
  return <>{children}</>
}
