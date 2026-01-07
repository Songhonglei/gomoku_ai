import { create } from 'zustand'
import { supabase, hasSupabase } from '@/lib/supabase'
import { retryWithBackoff, isNetworkError } from '@/utils/retry'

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
  initialize: () => void
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, username: string) => Promise<{ needsOtp: boolean }>
  resendOtp: (email: string) => Promise<void>
  verifyOtp: (email: string, token: string, username: string) => Promise<void>
  logout: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  enableGuestMode: () => void
}

// Initialize guestMode from localStorage
const initialGuestMode = localStorage.getItem('gomoku_guest') === 'true'

// Helper function to fetch user profile from database
const fetchUserProfile = async (userId: string): Promise<User | null> => {
  const { data, error } = await supabase
    .from('users')
    .select('id, email, username, avatar_url, level, total_games, wins, losses')
    .eq('id', userId)
    .single()

  if (error) {
    console.error('Error fetching user profile:', error)
    return null
  }

  return data
}

const emailExistsInProfiles = async (email: string): Promise<boolean> => {
  const { data, error } = await supabase.from('users').select('id').eq('email', email).limit(1)
  if (error) throw error
  return (data ?? []).length > 0
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  guestMode: initialGuestMode,

  initialize: () => {
    // If Supabase is not configured, enable guest mode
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

    // Set up auth state change listener
    supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event, session?.user?.email)

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (session?.user) {
          const userProfile = await fetchUserProfile(session.user.id)
          if (userProfile) {
            set({
              user: userProfile,
              isAuthenticated: true,
              isLoading: false,
              guestMode: false,
            })
          }
        }
      } else if (event === 'SIGNED_OUT') {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          guestMode: false,
        })
      } else if (event === 'INITIAL_SESSION') {
        if (session?.user) {
          const userProfile = await fetchUserProfile(session.user.id)
          if (userProfile) {
            set({
              user: userProfile,
              isAuthenticated: true,
              isLoading: false,
              guestMode: false,
            })
          } else {
            set({ isLoading: false })
          }
        } else {
          set({ isLoading: false })
        }
      }
    })

    // Get initial session
    supabase.auth.getSession().then(({ error }) => {
      if (error) {
        console.error('Error getting session:', error)
        set({ isLoading: false })
      }
      // Session will be handled by onAuthStateChange INITIAL_SESSION event
    })
  },

  login: async (email: string, password: string) => {
    // If Supabase is not configured, enable guest mode
    if (!hasSupabase) {
      console.log('Supabase not configured, enabling guest mode for login')
      localStorage.setItem('gomoku_guest', 'true')
      set({ guestMode: true, isAuthenticated: false, user: null, isLoading: false })
      return
    }

    try {
      await retryWithBackoff(
        async () => {
          const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
          })

          if (error) throw error
        },
        {
          maxRetries: 3,
          retryDelay: 1000,
        }
      )

      // Auth state will be updated by onAuthStateChange listener
    } catch (error) {
      console.error('Login error:', error)
      set({ isLoading: false })

      // Provide user-friendly error message for network errors
      if (isNetworkError(error)) {
        throw new Error('网络连接失败，请检查网络后重试')
      }
      throw error
    }
  },

  resendOtp: async (email: string) => {
    try {
      await retryWithBackoff(
        async () => {
          const { error } = await supabase.auth.resend({
            type: 'signup',
            email,
          })
          if (error) throw error
        },
        {
          maxRetries: 3,
          retryDelay: 1000,
        }
      )
    } catch (error) {
      console.error('Resend OTP error:', error)
      if (isNetworkError(error)) {
        throw new Error('网络连接失败，请检查网络后重试')
      }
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
      const normalizedEmail = email.trim()
      const normalizedUsername = username.trim()

      // First check if user exists in profiles table (fully registered)
      const profileExists = await emailExistsInProfiles(normalizedEmail)
      if (profileExists) {
        throw new Error('User already registered')
      }

      const result = await retryWithBackoff(
        async () => {
          const { data, error } = await supabase.auth.signUp({
            email: normalizedEmail,
            password,
            options: {
              data: {
                username: normalizedUsername,
              },
            },
          })

          if (error) {
            // Check for user already exists error
            const errorMsg = error.message.toLowerCase()
            if (errorMsg.includes('user already registered') ||
                errorMsg.includes('already registered') ||
                errorMsg.includes('email already') ||
                errorMsg.includes('duplicate')) {
              throw new Error('User already registered')
            }
            throw error
          }
          return data
        },
        {
          maxRetries: 3,
          retryDelay: 1000,
        }
      )

      // Check if user already exists by examining identities array
      // Supabase returns a fake user object with empty identities for existing unverified users
      if (result.user && (!result.user.identities || result.user.identities.length === 0)) {
        // User exists in auth but not verified yet - resend OTP and allow to proceed
        console.log('User exists but not verified, resending OTP')
        try {
          await supabase.auth.resend({
            type: 'signup',
            email: normalizedEmail,
          })
        } catch (resendError) {
          console.error('Error resending OTP:', resendError)
          // Continue anyway, they might still have a valid OTP
        }
        return { needsOtp: true }
      }

      // If session is null, it means email confirmation is required (OTP or Link)
      if (result.user && !result.session) {
        return { needsOtp: true }
      }

      // If we have a session immediately (email confirmation disabled), create profile
      if (result.user && result.session) {
        const { error: insertError } = await supabase.from('users').insert([
          {
            id: result.user.id,
            email: normalizedEmail,
            username: normalizedUsername,
          },
        ])

        if (insertError) {
          // checking if user already exists
          if (insertError.message.includes('duplicate key')) {
            throw new Error('User already registered')
          }
          throw insertError
        }

        // Auth state will be updated by onAuthStateChange listener
        return { needsOtp: false }
      }

      return { needsOtp: false }
    } catch (error) {
      console.error('Registration error:', error)
      if (isNetworkError(error)) {
        throw new Error('网络连接失败，请检查网络后重试')
      }
      throw error
    }
  },

  verifyOtp: async (email: string, token: string, username: string) => {
    try {
      const result = await retryWithBackoff(
        async () => {
          const { data, error } = await supabase.auth.verifyOtp({
            email,
            token,
            type: 'signup',
          })

          if (error) throw error
          return data
        },
        {
          maxRetries: 3,
          retryDelay: 1000,
        }
      )

      if (result.user && result.session) {
        // Check if user profile already exists
        const { data: existingUser } = await supabase
          .from('users')
          .select('id')
          .eq('id', result.user.id)
          .single()

        if (!existingUser) {
          const { error: insertError } = await supabase.from('users').insert([
            {
              id: result.user.id,
              email,
              username,
            },
          ])
          if (insertError) throw insertError
        }

        // Auth state will be updated by onAuthStateChange listener
      }
    } catch (error) {
      console.error('OTP Verification error:', error)
      if (isNetworkError(error)) {
        throw new Error('网络连接失败，请检查网络后重试')
      }
      throw error
    }
  },

  logout: async () => {
    try {
      if (hasSupabase) {
        await supabase.auth.signOut()
      }
      localStorage.removeItem('gomoku_guest')
      set({
        user: null,
        isAuthenticated: false,
        guestMode: false,
      })
    } catch (error) {
      console.error('Logout error:', error)
      throw error
    }
  },

  resetPassword: async (email: string) => {
    try {
      const normalizedEmail = email.trim().toLowerCase()

      const redirectUrl = `${window.location.origin}/auth`
      await retryWithBackoff(
        async () => {
          const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
            redirectTo: redirectUrl,
          })
          if (error) throw error
        },
        {
          maxRetries: 3,
          retryDelay: 1000,
        }
      )
    } catch (error) {
      if (isNetworkError(error)) {
        throw new Error('网络连接失败，请检查网络后重试')
      }
      throw error
    }
  },

  enableGuestMode: () => {
    localStorage.setItem('gomoku_guest', 'true')
    set({ guestMode: true, isAuthenticated: false, user: null, isLoading: false })
  },
}))
