import { useEffect } from "react"
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { useAuthStore } from "@/stores/authStore"
import { cleanupLegacyAuthData } from "@/utils/cleanupStorage"
import ErrorBoundary from "@/components/ErrorBoundary"
import Home from "@/pages/Home"
import Auth from "@/pages/Auth"
import Lobby from "@/pages/Lobby"
import Game from "@/pages/Game"
import Stats from "@/pages/Stats"
import Replay from "@/pages/Replay"
import Settings from "@/pages/Settings"
import Profile from "@/pages/Profile"
import Rules from "@/pages/Rules"
import ProtectedRoute from "@/components/ProtectedRoute"

export default function App() {
  const initialize = useAuthStore((state) => state.initialize)

  useEffect(() => {
    // Clean up legacy auth data first
    cleanupLegacyAuthData()

    // Then initialize auth
    initialize()
  }, [initialize])

  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/lobby" element={
            <ProtectedRoute>
              <Lobby />
            </ProtectedRoute>
          } />
          <Route path="/game" element={
            <ProtectedRoute>
              <Game />
            </ProtectedRoute>
          } />
          <Route path="/stats" element={
            <ProtectedRoute>
              <Stats />
            </ProtectedRoute>
          } />
          <Route path="/replay" element={
            <ProtectedRoute>
              <Replay />
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/rules" element={<Rules />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  )
}
