/**
 * Clean up legacy localStorage data from previous authentication implementations
 * This should be run once on app initialization to migrate to Supabase-managed sessions
 */

// Legacy keys that should be removed (pre-Supabase implementation)
const LEGACY_AUTH_KEYS = [
  'gomoku_user',           // Old user object
  'gomoku_token',          // Old auth token
  'gomoku_session',        // Old session data
  'gomoku_auth',           // Old auth state
  'gomoku_refresh_token',  // Old refresh token
  'user_id',               // Generic user ID
  'access_token',          // Generic access token
  'auth_token',            // Generic auth token
]

// Keys to preserve
const PRESERVE_KEYS = [
  'gomoku_guest',          // Guest mode preference
  'gomoku_theme',          // Theme preference
  'gomoku_lang',           // Language preference
  'gomoku_custom_scenery_images', // Custom backgrounds
]

/**
 * Clean up legacy authentication data from localStorage
 * Preserves user preferences and game settings
 */
export function cleanupLegacyAuthData(): void {
  console.log('🧹 Cleaning up legacy authentication data...')

  let cleanedCount = 0

  // Remove legacy auth keys
  LEGACY_AUTH_KEYS.forEach(key => {
    if (localStorage.getItem(key) !== null) {
      localStorage.removeItem(key)
      cleanedCount++
      console.log(`  ✓ Removed: ${key}`)
    }
  })

  // Scan for any other suspicious auth-related keys
  const allKeys = Object.keys(localStorage)
  allKeys.forEach(key => {
    // Skip preserved keys and Supabase managed keys
    if (PRESERVE_KEYS.includes(key)) return
    if (key.startsWith('sb-')) return // Supabase keys

    // Remove keys that look like auth data
    const lowerKey = key.toLowerCase()
    if (
      lowerKey.includes('token') ||
      lowerKey.includes('session') ||
      lowerKey.includes('auth') ||
      lowerKey.includes('user') && !lowerKey.includes('username')
    ) {
      // Double check it's not in preserve list
      if (!PRESERVE_KEYS.includes(key)) {
        localStorage.removeItem(key)
        cleanedCount++
        console.log(`  ✓ Removed suspicious key: ${key}`)
      }
    }
  })

  if (cleanedCount > 0) {
    console.log(`✅ Cleaned ${cleanedCount} legacy auth items`)
  } else {
    console.log('✅ No legacy auth data found')
  }
}

/**
 * Verify localStorage health
 * Returns true if no legacy data exists
 */
export function verifyStorageHealth(): boolean {
  const hasLegacyData = LEGACY_AUTH_KEYS.some(key => localStorage.getItem(key) !== null)

  if (hasLegacyData) {
    console.warn('⚠️ Legacy authentication data detected')
    return false
  }

  console.log('✅ Storage health check passed')
  return true
}

/**
 * Get storage statistics
 */
export function getStorageStats(): {
  totalKeys: number
  supabaseKeys: number
  preservedKeys: number
  otherKeys: number
} {
  const allKeys = Object.keys(localStorage)
  const supabaseKeys = allKeys.filter(k => k.startsWith('sb-'))
  const preservedKeys = allKeys.filter(k => PRESERVE_KEYS.includes(k))
  const otherKeys = allKeys.filter(k => !k.startsWith('sb-') && !PRESERVE_KEYS.includes(k))

  return {
    totalKeys: allKeys.length,
    supabaseKeys: supabaseKeys.length,
    preservedKeys: preservedKeys.length,
    otherKeys: otherKeys.length,
  }
}
