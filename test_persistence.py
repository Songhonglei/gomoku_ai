from playwright.sync_api import sync_playwright
import time

def test_persistence():
    """测试authStore状态持久化"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🚀 测试authStore状态持久化...")

        # 1. 访问auth页面并启用guest模式
        print("\n📋 1. 启用guest模式...")
        page.goto('http://localhost:5173/auth')
        page.wait_for_load_state('networkidle')
        time.sleep(1)

        guest_btn = page.locator('text="以游客身份进入"')
        if guest_btn.is_visible():
            guest_btn.click()
            time.sleep(1)
            print(f"   启用后URL: {page.url}")

        # 2. 检查localStorage
        print("\n📋 2. 检查localStorage...")
        storage = page.evaluate("""() => ({
            theme: localStorage.getItem('gomoku_theme'),
            guest: localStorage.getItem('gomoku_guest'),
            all: { ...localStorage }
        })""")
        print(f"   localStorage: {storage}")

        # 3. 直接访问Settings，不通过导航
        print("\n📋 3. 直接访问Settings...")
        page.goto('http://localhost:5173/settings')
        page.wait_for_load_state('networkidle')
        time.sleep(2)

        print(f"   访问后URL: {page.url}")

        # 4. 再次检查localStorage
        storage2 = page.evaluate("""() => ({
            theme: localStorage.getItem('gomoku_theme'),
            guest: localStorage.getItem('gomoku_guest'),
            all: { ...localStorage }
        })""")
        print(f"   访问后localStorage: {storage2}")

        # 5. 检查sessionStorage
        session_storage = page.evaluate("""() => ({
            ...sessionStorage
        })""")
        print(f"   sessionStorage: {session_storage}")

        # 6. 检查cookie
        cookies = page.context.cookies()
        print(f"   cookies: {cookies}")

        # 7. 如果在auth页面，尝试手动设置localStorage并刷新
        if '/auth' in page.url:
            print("\n📋 4. 尝试手动设置localStorage...")
            page.evaluate("""() => {
                localStorage.setItem('gomoku_guest', 'true');
                localStorage.setItem('gomoku_theme', 'cyberpunk');
            }""")

            # 检查设置后的storage
            storage3 = page.evaluate("""() => ({
                theme: localStorage.getItem('gomoku_theme'),
                guest: localStorage.getItem('gomoku_guest')
            })""")
            print(f"   设置后storage: {storage3}")

            # 刷新页面
            page.reload()
            page.wait_for_load_state('networkidle')
            time.sleep(2)
            print(f"   刷新后URL: {page.url}")

            # 检查authStore状态
            auth_state = page.evaluate("""() => {
                // 检查是否有全局store
                const keys = Object.keys(window).filter(k => k.includes('store') || k.includes('Store'));
                return {
                    url: window.location.href,
                    keys: keys,
                    theme: localStorage.getItem('gomoku_theme'),
                    guest: localStorage.getItem('gomoku_guest')
                }
            }""")
            print(f"   刷新后状态: {auth_state}")

        browser.close()
        print("\n✅ 测试完成！")

if __name__ == "__main__":
    test_persistence()
