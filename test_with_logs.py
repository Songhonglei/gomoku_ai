from playwright.sync_api import sync_playwright
import time

def test_with_console_logs():
    """测试并捕获控制台日志"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()

        # 捕获控制台日志
        page.on("console", lambda msg: print(f"   [Console {msg.type}] {msg.text}"))

        print("🚀 测试并捕获控制台日志...")

        # 1. 访问首页
        print("\n📋 1. 访问首页...")
        page.goto('http://localhost:5173/')
        page.wait_for_load_state('networkidle')
        time.sleep(2)

        # 2. 点击开始游戏
        print("\n📋 2. 点击开始游戏...")
        start_btn = page.locator('text="开始游戏"').first
        if start_btn.is_visible():
            start_btn.click()
            time.sleep(2)
            print(f"   当前URL: {page.url}")

        # 3. 点击游客模式
        print("\n📋 3. 点击游客模式...")
        guest_btn = page.locator('text="以游客身份进入"')
        if guest_btn.is_visible():
            guest_btn.click()
            time.sleep(2)
            print(f"   当前URL: {page.url}")

        # 4. 访问Settings页面
        print("\n📋 4. 访问Settings页面...")
        page.goto('http://localhost:5173/settings')
        page.wait_for_load_state('networkidle')
        time.sleep(3)
        print(f"   Settings URL: {page.url}")

        # 5. 检查authStore状态
        print("\n📋 5. 检查authStore状态...")
        auth_state = page.evaluate("""() => {
            // 尝试从window访问store（如果暴露了）
            if (window.__AUTH_STORE__) {
                return window.__AUTH_STORE__;
            }
            // 或者检查localStorage
            return {
                theme: localStorage.getItem('gomoku_theme'),
                hasAuth: !!localStorage.getItem('gomoku_auth')
            }
        }""")
        print(f"   Auth状态: {auth_state}")

        # 6. 检查页面DOM
        print("\n📋 6. 检查Settings页面DOM...")
        content = page.content()
        if '/settings' in page.url:
            print("   ✅ 在Settings页面")

            # 查找所有按钮
            buttons = page.locator('button').all()
            print(f"   按钮数量: {len(buttons)}")
            for btn in buttons[:10]:
                text = btn.inner_text().strip()
                if text:
                    print(f"     - {text}")

            # 查找主题相关
            theme_keywords = ['赛博', '朋克', '可爱', '少女', '古典', '简约', '自然']
            found = [kw for kw in theme_keywords if kw in content]
            print(f"   主题关键词: {found}")

            # 截图
            page.screenshot(path='/tmp/settings_with_logs.png')
            print("   📸 截图已保存")
        else:
            print(f"   ❌ 不在Settings页面，重定向到: {page.url}")

            # 检查auth页面内容
            auth_content = page.content()
            if '以游客身份进入' in auth_content:
                print("   仍在auth页面，需要点击游客按钮")

        browser.close()
        print("\n✅ 测试完成！")

if __name__ == "__main__":
    test_with_console_logs()
