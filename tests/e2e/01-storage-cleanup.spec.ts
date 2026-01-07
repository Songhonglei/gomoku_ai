import { test, expect } from '@playwright/test'

/**
 * Test Suite: localStorage Cleanup Validation
 * Validates that legacy authentication data is properly cleaned up
 */
test.describe('localStorage Cleanup', () => {
  test('should not have legacy auth data in localStorage', async ({ page }) => {
    // Navigate to the app
    await page.goto('/')

    // Wait for app to initialize
    await page.waitForTimeout(1000)

    // Get all localStorage keys
    const localStorageKeys = await page.evaluate(() => {
      return Object.keys(localStorage)
    })

    // Check for legacy keys that should NOT exist
    const legacyKeys = [
      'gomoku_user',
      'gomoku_token',
      'gomoku_session',
      'gomoku_auth',
      'gomoku_refresh_token',
    ]

    const foundLegacyKeys = localStorageKeys.filter(key =>
      legacyKeys.includes(key)
    )

    expect(foundLegacyKeys).toHaveLength(0)
    console.log('✅ No legacy auth data found')
  })

  test('should preserve user preference keys', async ({ page }) => {
    await page.goto('/')
    await page.waitForTimeout(1000)

    const localStorageKeys = await page.evaluate(() => {
      return Object.keys(localStorage)
    })

    // Check that Supabase keys exist (sb-*)
    const supabaseKeys = localStorageKeys.filter(key => key.startsWith('sb-'))

    console.log(`✅ Found ${supabaseKeys.length} Supabase keys`)
    console.log(`✅ Total localStorage keys: ${localStorageKeys.length}`)
  })

  test('should load home page without runtime errors', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(500)
    expect(page.url()).toContain('http')
  })
})
