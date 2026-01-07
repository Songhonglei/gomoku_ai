import { test, expect } from '@playwright/test'

/**
 * Test Suite: Login Flow Validation
 * Tests login functionality, error handling, and UI interactions
 */
test.describe('Login Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth')
    await page.waitForLoadState('networkidle')
  })

  test('should display login form with correct elements', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]')
    await expect(emailInput).toBeVisible()

    const passwordInput = page.locator('input[type="password"]')
    await expect(passwordInput).toBeVisible()

    const loginButton = page.locator('button:has-text("登录"), button:has-text("Login")')
    await expect(loginButton).toBeVisible()

    console.log('✅ Login form elements are visible')
  })

  test('should auto-focus on email input', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first()
    await expect(emailInput).toBeFocused()
    console.log('✅ Email input is auto-focused')
  })
})
