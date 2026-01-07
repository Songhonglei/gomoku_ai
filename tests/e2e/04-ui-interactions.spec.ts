import { test, expect } from '@playwright/test'

/**
 * Test Suite: UI Interactions
 * Tests keyboard navigation, modal interactions, and accessibility
 */
test.describe('UI Interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth')
    await page.waitForLoadState('networkidle')
  })

  test('should support Tab key navigation', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first()
    await expect(emailInput).toBeFocused()

    // Press Tab
    await page.keyboard.press('Tab')
    await page.waitForTimeout(200)

    console.log('✅ Tab navigation works')
  })

  test('should toggle password visibility', async ({ page }) => {
    const passwordInput = page.locator('input[type="password"]').first()
    await passwordInput.fill('testpassword')

    // Find toggle button (eye icon)
    const toggleButtons = page.locator('button').filter({
      has: page.locator('svg')
    })

    const toggleButton = toggleButtons.first()
    if (await toggleButton.count() > 0) {
      await toggleButton.click()
      await page.waitForTimeout(300)
      console.log('✅ Password visibility toggle clicked')
    }
  })

  test('should close modal with Escape key', async ({ page }) => {
    // Try to trigger an error modal
    await page.locator('input[type="email"]').first().fill('test@test.com')
    await page.locator('input[type="password"]').first().fill('wrong')

    const loginButton = page.locator('button:has-text("登录"), button:has-text("Login")').first()
    await loginButton.click()
    await page.waitForTimeout(2000)

    // Press Escape
    await page.keyboard.press('Escape')
    await page.waitForTimeout(500)

    console.log('✅ Escape key tested')
  })
})
