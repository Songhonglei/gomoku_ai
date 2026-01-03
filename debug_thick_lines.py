from playwright.sync_api import sync_playwright
import time

def debug_thick_lines():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🚀 Debugging thick lines...")

        # Login as guest
        page.goto('http://localhost:5173/auth')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        if page.locator('text="以游客身份进入"').count() > 0:
            page.locator('text="以游客身份进入"').click()
            time.sleep(1)

        # Go to game page
        page.goto('http://localhost:5173/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        
        # Check classic theme first
        print("\nChecking Classic Theme:")
        check_styles(page)

        # Switch to Ocean theme
        print("\nSwitching to Ocean Theme:")
        page.evaluate("document.documentElement.classList.add('theme-ocean')")
        check_styles(page)

def check_styles(page):
    # Check .texture-wood background
    bg_image = page.evaluate("""() => {
        const el = document.querySelector('.texture-wood');
        return getComputedStyle(el).backgroundImage;
    }""")
    print(f"Texture Wood BG: {bg_image[:200]}...")

    # Check .texture-wood::after (grid lines in some themes)
    after_bg = page.evaluate("""() => {
        const el = document.querySelector('.texture-wood');
        const after = getComputedStyle(el, '::after');
        return after.backgroundImage;
    }""")
    print(f"Texture Wood ::after BG: {after_bg[:200]}...")

    # Check grid div in GameBoard
    grid_style = page.evaluate("""() => {
        const grids = document.querySelectorAll('div[style*="background-image"]');
        // Find the one with gradients
        for (const g of grids) {
            if (g.style.backgroundImage.includes('linear-gradient')) {
                return g.style.backgroundImage;
            }
        }
        return 'Not found';
    }""")
    print(f"JS Grid BG: {grid_style[:200]}...")

if __name__ == "__main__":
    debug_thick_lines()
