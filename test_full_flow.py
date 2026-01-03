from playwright.sync_api import sync_playwright
import time

def test_full_flow():
    """测试完整流程，包括点击开始游戏"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🚀 测试完整流程...")

        # 1. 访问首页并点击"开始游戏"
        print("\n📋 1. 访问首页并点击开始游戏...")
        page.goto('http://localhost:5173/')
        page.wait_for_load_state('networkidle')
        time.sleep(2)

        # 检查首页内容
        content = page.content()
        print(f"   首页内容长度: {len(content)}")

        # 查找"开始游戏"按钮
        start_btn = page.locator('text="开始游戏"').first
        if start_btn.is_visible():
            print("   ✅ 找到开始游戏按钮，点击...")
            start_btn.click()
            time.sleep(2)

            current_url = page.url
            print(f"   点击后URL: {current_url}")

            # 检查是否跳转到auth页面
            if '/auth' in current_url:
                print("   ❌ 跳转到了认证页面，检查是否有游客模式按钮...")

                guest_btn = page.locator('text="以游客身份进入"')
                if guest_btn.is_visible():
                    print("   ✅ 找到游客按钮，点击...")
                    guest_btn.click()
                    time.sleep(1)
                    print(f"   点击游客后URL: {page.url}")
                else:
                    print("   ❌ 未找到游客按钮")
            elif '/lobby' in current_url:
                print("   ✅ 直接进入大厅")
            else:
                print(f"   ⚠️ 跳转到未知页面: {current_url}")
        else:
            print("   ❌ 未找到开始游戏按钮")

        # 2. 现在应该在大厅或需要认证
        current_url = page.url
        if '/lobby' not in current_url:
            print("\n📋 2. 手动启用游客模式并访问大厅...")
            # 尝试直接设置localStorage
            page.evaluate("() => localStorage.setItem('gomoku_theme', 'classic')")
            # 尝试访问auth页面并点击游客
            page.goto('http://localhost:5173/auth')
            page.wait_for_load_state('networkidle')
            time.sleep(1)

            guest_btn = page.locator('text="以游客身份进入"')
            if guest_btn.is_visible():
                guest_btn.click()
                time.sleep(1)
                print(f"   游客模式后URL: {page.url}")

        # 3. 现在访问Settings页面
        print("\n📋 3. 访问Settings页面...")
        page.goto('http://localhost:5173/settings')
        page.wait_for_load_state('networkidle')
        time.sleep(2)

        current_url = page.url
        print(f"   Settings URL: {current_url}")

        if '/settings' in current_url:
            print("   ✅ 成功访问Settings页面!")

            # 检查页面内容
            content = page.content()

            # 查找所有按钮
            buttons = page.locator('button').all()
            print(f"   找到 {len(buttons)} 个按钮:")
            for i, btn in enumerate(buttons):
                text = btn.inner_text().strip()
                if text:
                    print(f"     {i+1}. {text}")

            # 查找主题按钮
            theme_btns = []
            for btn in buttons:
                text = btn.inner_text().strip()
                if any(kw in text for kw in ['赛博', '朋克', '可爱', '少女', 'Cyberpunk', 'Kawaii', '古典', '简约', '自然']):
                    theme_btns.append(text)

            print(f"   主题按钮: {theme_btns}")

            # 尝试点击赛博朋克
            cyber_btn = page.locator('button:has-text("赛博朋克")').first
            if cyber_btn.is_visible():
                print("   ✅ 点击赛博朋克按钮...")
                cyber_btn.click()
                time.sleep(0.5)

                theme_class = page.evaluate("() => document.documentElement.className")
                theme_storage = page.evaluate("() => localStorage.getItem('gomoku_theme')")
                print(f"   主题类名: {theme_class}")
                print(f"   localStorage: {theme_storage}")

                if 'theme-cyberpunk' in theme_class:
                    print("   ✅ 赛博朋克主题应用成功!")
                else:
                    print("   ❌ 赛博朋克主题未应用")

            # 截图
            page.screenshot(path='/tmp/settings_final.png')
            print("   📸 Settings截图已保存")

        else:
            print("   ❌ 无法访问Settings页面")

        # 4. 测试Lobby页面
        print("\n📋 4. 测试Lobby页面...")
        page.goto('http://localhost:5173/lobby')
        page.wait_for_load_state('networkidle')
        time.sleep(1)

        lobby_html = page.content()
        grid_class = 'grid-cols-1 lg:grid-cols-2' in lobby_html
        print(f"   Lobby grid布局: {grid_class}")

        # 检查ScrollContainer
        scroll_containers = page.locator('div[class*="scroll-container"]').all()
        print(f"   ScrollContainer数量: {len(scroll_containers)}")

        # 检查实际的grid div
        all_divs = page.locator('div').all()
        grid_divs = []
        for div in all_divs:
            cls = div.get_attribute('class') or ''
            if 'grid' in cls and 'grid-cols' in cls:
                grid_divs.append(cls[:80])

        print(f"   Grid divs (前3个):")
        for i, cls in enumerate(grid_divs[:3]):
            print(f"     {i+1}. {cls}...")

        page.screenshot(path='/tmp/lobby_final.png')
        print("   📸 Lobby截图已保存")

        # 5. 测试游戏页面
        print("\n📋 5. 测试游戏页面...")
        page.goto('http://localhost:5173/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        time.sleep(1)

        game_theme = page.evaluate("() => document.documentElement.className")
        print(f"   游戏页面主题: {game_theme}")

        pieces = page.locator('.game-piece-black, .game-piece-white').all()
        print(f"   棋子元素数量: {len(pieces)}")

        if pieces:
            first_piece = pieces[0]
            cls = first_piece.get_attribute('class')
            print(f"   第一个棋子class: {cls}")

            # 检查计算样式
            piece_styles = page.evaluate("""() => {
                const piece = document.querySelector('.game-piece-black');
                if (!piece) return null;
                const styles = getComputedStyle(piece);
                return {
                    background: styles.background,
                    boxShadow: styles.boxShadow,
                    border: styles.border
                }
            }""")
            print(f"   黑棋样式: {piece_styles}")

        page.screenshot(path='/tmp/game_final.png')
        print("   📸 游戏页面截图已保存")

        # 6. 全局主题检查
        print("\n📋 6. 全局主题检查...")
        pages_to_check = [
            ('首页', 'http://localhost:5173/'),
            ('设置', 'http://localhost:5173/settings'),
            ('游戏', 'http://localhost:5173/game?mode=pvp'),
            ('大厅', 'http://localhost:5173/lobby')
        ]

        for page_name, url in pages_to_check:
            page.goto(url)
            page.wait_for_load_state('networkidle')
            time.sleep(0.3)
            theme_class = page.evaluate("() => document.documentElement.className")
            has_theme = 'theme-' in theme_class
            print(f"   {page_name}: {theme_class} {'✅' if has_theme else '❌'}")

        browser.close()
        print("\n✅ 测试完成！")

if __name__ == "__main__":
    test_full_flow()
