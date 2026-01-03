from playwright.sync_api import sync_playwright
import time

def test_guest_flow():
    """测试游客模式流程"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🚀 测试游客模式流程...")

        # 1. 访问首页
        print("\n📋 1. 访问首页...")
        page.goto('http://localhost:5173/')
        page.wait_for_load_state('networkidle')
        time.sleep(1)

        # 2. 检查是否需要认证
        current_url = page.url
        print(f"   当前URL: {current_url}")

        if '/auth' in current_url:
            print("   ✅ 跳转到认证页面，点击游客模式...")
            guest_btn = page.locator('text="以游客身份进入"')
            if guest_btn.is_visible():
                guest_btn.click()
                time.sleep(1)
                print(f"   点击后URL: {page.url}")
            else:
                print("   ❌ 未找到游客模式按钮")
        else:
            print("   ✅ 无需认证，直接访问")

        # 3. 访问Settings页面
        print("\n📋 2. 访问Settings页面...")
        page.goto('http://localhost:5173/settings')
        page.wait_for_load_state('networkidle')
        time.sleep(2)

        current_url = page.url
        print(f"   Settings URL: {current_url}")

        if '/settings' in current_url:
            print("   ✅ 成功访问Settings页面")

            # 检查页面内容
            content = page.content()
            print(f"   页面内容长度: {len(content)}")

            # 查找所有按钮
            buttons = page.locator('button').all()
            print(f"   找到 {len(buttons)} 个按钮:")
            for i, btn in enumerate(buttons):
                text = btn.inner_text().strip()
                if text:
                    print(f"     {i+1}. {text}")

            # 查找主题相关元素
            theme_keywords = ['赛博', '朋克', '可爱', '少女', 'Cyberpunk', 'Kawaii', '古典', '简约', '自然', '主题']
            found_keywords = [kw for kw in theme_keywords if kw in content]
            print(f"   找到主题关键词: {found_keywords}")

            # 截图
            page.screenshot(path='/tmp/settings_guest.png')
            print("   📸 Settings截图已保存")

        else:
            print("   ❌ 未能访问Settings页面，当前在:", current_url)

        # 4. 测试主题切换
        print("\n📋 3. 测试主题切换...")
        try:
            # 尝试点击赛博朋克按钮
            cyber_btn = page.locator('button:has-text("赛博"), button:has-text("Cyberpunk")').first
            if cyber_btn.is_visible():
                print("   ✅ 找到赛博朋克按钮，点击...")
                cyber_btn.click()
                time.sleep(0.5)

                theme_class = page.evaluate("() => document.documentElement.className")
                print(f"   主题类名: {theme_class}")

                # 检查localStorage
                theme_storage = page.evaluate("() => localStorage.getItem('gomoku_theme')")
                print(f"   localStorage主题: {theme_storage}")

                if 'theme-cyberpunk' in theme_class:
                    print("   ✅ 赛博朋克主题应用成功!")
                else:
                    print("   ❌ 赛博朋克主题未应用")
            else:
                print("   ❌ 未找到赛博朋克按钮")
        except Exception as e:
            print(f"   ❌ 主题切换测试错误: {e}")

        # 5. 测试Lobby页面
        print("\n📋 4. 测试Lobby页面...")
        page.goto('http://localhost:5173/lobby')
        page.wait_for_load_state('networkidle')
        time.sleep(1)

        lobby_html = page.content()
        if 'grid-cols-1 lg:grid-cols-2' in lobby_html:
            print("   ✅ Lobby有正确的grid布局类")
        else:
            print("   ❌ Lobby grid类未找到")

        # 检查ScrollContainer
        scroll_containers = page.locator('div[class*="scroll-container"]').all()
        print(f"   找到 {len(scroll_containers)} 个scroll-container元素")

        # 检查grid div
        all_divs = page.locator('div').all()
        grid_divs = [d for d in all_divs if 'grid' in (d.get_attribute('class') or '')]
        print(f"   包含'grid'的div数量: {len(grid_divs)}")

        for i, div in enumerate(grid_divs[:3]):
            cls = div.get_attribute('class')
            if cls and 'grid' in cls:
                print(f"   Grid div {i+1}: {cls[:100]}...")

        page.screenshot(path='/tmp/lobby_guest.png')
        print("   📸 Lobby截图已保存")

        # 6. 测试游戏页面
        print("\n📋 5. 测试游戏页面...")
        page.goto('http://localhost:5173/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        time.sleep(1)

        game_theme = page.evaluate("() => document.documentElement.className")
        print(f"   游戏页面主题: {game_theme}")

        pieces = page.locator('.game-piece-black, .game-piece-white').all()
        print(f"   找到 {len(pieces)} 个棋子元素")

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
            print(f"   黑棋计算样式: {piece_styles}")

        page.screenshot(path='/tmp/game_guest.png')
        print("   📸 游戏页面截图已保存")

        # 7. 全局主题一致性检查
        print("\n📋 6. 全局主题一致性检查...")
        pages_to_check = [
            ('首页', 'http://localhost:5173/'),
            ('设置', 'http://localhost:5173/settings'),
            ('游戏', 'http://localhost:5173/game?mode=pvp'),
            ('大厅', 'http://localhost:5173/lobby')
        ]

        for page_name, url in pages_to_check:
            page.goto(url)
            page.wait_for_load_state('networkidle')
            time.sleep(0.5)
            theme_class = page.evaluate("() => document.documentElement.className")
            print(f"   {page_name}: {theme_class}")

        browser.close()
        print("\n✅ 所有测试完成！")

if __name__ == "__main__":
    test_guest_flow()
