import { create } from 'zustand'
import { supabase, hasSupabase } from '@/lib/supabase'

interface User {
  id: string
  email: string
  username: string
  avatar_url?: string
  level: number
  total_games: number
  wins: number
  losses: number
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  guestMode: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, username: string) => Promise<{ needsOtp: boolean }>
  verifyOtp: (email: string, token: string, username: string) => Promise<void>
  logout: () => Promise<void>
  checkAuth: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  enableGuestMode: () => void
}

// Initialize guestMode from localStorage
const initialGuestMode = localStorage.getItem('gomoku_guest') === 'true'

const SESSION_DURATION = 60 * 60 * 1000 // 1 hour

const persistSession = (user: User) => {
  localStorage.setItem('gomoku_user', JSON.stringify(user))
  localStorage.setItem('gomoku_session_expiry', (Date.now() + SESSION_DURATION).toString())
}

const clearSession = () => {
  localStorage.removeItem('gomoku_user')
  localStorage.removeItem('gomoku_session_expiry')
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  guestMode: initialGuestMode,

  login: async (email: string, password: string) => {
    // If Supabase is not configured, enable guest mode
    if (!hasSupabase) {
      console.log('Supabase not configured, enabling guest mode for login')
      localStorage.setItem('gomoku_guest', 'true')
      set({ guestMode: true, isAuthenticated: false, user: null, isLoading: false })
      return
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      if (data.user) {
        const { data: userData } = await supabase
          .from('users')
          .select('*')
          .eq('email', email)
          .single()

        if (userData) {
          persistSession(userData)
          set({
            user: userData,
            isAuthenticated: true,
            isLoading: false,
          })
        }
      }
    } catch (error) {
      console.error('Login error:', error)
      // Enable guest mode on login failure
      localStorage.setItem('gomoku_guest', 'true')
      set({ guestMode: true, isAuthenticated: false, user: null, isLoading: false })
      throw error
    }
  },

  register: async (email: string, password: string, username: string) => {
    // If Supabase is not configured, enable guest mode
    if (!hasSupabase) {
      console.log('Supabase not configured, enabling guest mode for register')
      localStorage.setItem('gomoku_guest', 'true')
      set({ guestMode: true, isAuthenticated: false, user: null, isLoading: false })
      return { needsOtp: false }
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
          },
        },
      })

      if (error) throw error

      // If session is null, it means email confirmation is required (OTP or Link)
      if (data.user && !data.session) {
        return { needsOtp: true }
      }

      // If we have a session immediately (email confirmation disabled), create profile
      if (data.user && data.session) {
        const { error: insertError } = await supabase.from('users').insert([
          {
            id: data.user.id,
            email,
            username,
            password_hash: 'temp_hash', // 在实际项目中应该使用bcrypt等加密
          },
        ])

        if (insertError) {
            // If insert fails (e.g. user already exists), we might want to ignore or handle it
            // checking if user already exists
            if (!insertError.message.includes('duplicate key')) {
                throw insertError
            }
        }

        const newUser = {
          id: data.user.id,
          email,
          username,
          level: 1,
          total_games: 0,
          wins: 0,
          losses: 0,
        }

        persistSession(newUser)

        set({
          user: newUser,
          isAuthenticated: true,
          isLoading: false,
        })
        return { needsOtp: false }
      }
      
      return { needsOtp: false }
    } catch (error) {
      console.error('Registration error:', error)
      // Only enable guest mode if it's a critical system error, not for validation errors
      // But for now, let's throw the error to be handled by the UI
      throw error
    }
  },

  verifyOtp: async (email: string, token: string, username: string) => {
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'signup',
      })

      if (error) throw error

      if (data.user && data.session) {
        // Check if user profile already exists
        const { data: existingUser } = await supabase
          .from('users')
          .select('*')
          .eq('id', data.user.id)
          .single()

        if (!existingUser) {
           const { error: insertError } = await supabase.from('users').insert([
            {
              id: data.user.id,
              email,
              username,
              password_hash: 'temp_hash',
            },
          ])
          if (insertError) throw insertError
        }

        const userToSet = existingUser || {
          id: data.user.id,
          email,
          username,
          level: 1,
          total_games: 0,
          wins: 0,
          losses: 0,
        }

        persistSession(userToSet)

        set({
          user: userToSet,
          isAuthenticated: true,
          isLoading: false,
        })
      }
    } catch (error) {
      console.error('OTP Verification error:', error)
      throw error
    }
  },

  logout: async () => {
    try {
      await supabase.auth.signOut()
      localStorage.removeItem('gomoku_guest')
      clearSession()
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        guestMode: false,
      })
    } catch (error) {
      console.error('Logout error:', error)
      throw error
    }
  },

  checkAuth: async () => {
    // If Supabase is not configured, immediately enable guest mode
    if (!hasSupabase) {
      console.log('Supabase not configured, enabling guest mode')
      localStorage.setItem('gomoku_guest', 'true')
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        guestMode: true,
      })
      return
    }

    // Check local session first
    const localUser = localStorage.getItem('gomoku_user')
    const localExpiry = localStorage.getItem('gomoku_session_expiry')

    if (localUser && localExpiry) {
      const expiry = parseInt(localExpiry, 10)
      if (Date.now() < expiry) {
        try {
          const user = JSON.parse(localUser)
          console.log('Restoring session from local cache')
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          })
          return
        } catch (e) {
          console.error('Failed to parse local user data', e)
          clearSession()
        }
      } else {
        console.log('Local session expired')
        clearSession()
      }
    }

    try {
      const { data: { session } } = await supabase.auth.getSession()

      if (session?.user) {
        const { data: userData } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single()

        if (userData) {
          persistSession(userData) // Update local session on successful remote check
          set({
            user: userData,
            isAuthenticated: true,
            isLoading: false,
          })
        }
      } else {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        })
      }
    } catch (error) {
      console.warn('Supabase connection failed, enabling guest mode:', error)
      // Enable guest mode when Supabase is unavailable
      localStorage.setItem('gomoku_guest', 'true')
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        guestMode: true,
      })
    }
  },

  resetPassword: async (email: string) => {
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/auth',
    })
  },

  enableGuestMode: () => {
    localStorage.setItem('gomoku_guest', 'true')
    set({ guestMode: true, isAuthenticated: false, user: null, isLoading: false })
  },
}))
