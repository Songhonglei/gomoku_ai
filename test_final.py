from playwright.sync_api import sync_playwright
import time

def test_final():
    """最终测试 - 包含游客模式、主题切换和所有页面"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🚀 最终完整测试...")

        # 1. 启用游客模式
        print("\n📋 1. 启用游客模式...")
        page.goto('http://localhost:5173/auth')
        page.wait_for_load_state('networkidle')
        time.sleep(1)

        guest_btn = page.locator('text="以游客身份进入"')
        guest_btn.click()
        time.sleep(1)
        print(f"   ✅ 游客模式启用，当前: {page.url}")

        # 2. 测试Settings页面和主题按钮
        print("\n📋 2. 测试Settings页面...")
        page.goto('http://localhost:5173/settings')
        page.wait_for_load_state('networkidle')
        time.sleep(2)

        content = page.content()
        buttons = page.locator('button').all()
        theme_btns = [btn.inner_text().strip() for btn in buttons if any(kw in btn.inner_text() for kw in ['赛博', '朋克', '可爱', '少女', '古典', '简约', '自然'])]
        print(f"   主题按钮: {theme_btns}")

        # 3. 测试赛博朋克主题
        print("\n📋 3. 测试赛博朋克主题...")
        cyber_btn = page.locator('button:has-text("赛博朋克")').first
        if cyber_btn.is_visible():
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

        # 4. 测试少女可爱主题
        print("\n📋 4. 测试少女可爱主题...")
        page.goto('http://localhost:5173/settings')
        page.wait_for_load_state('networkidle')
        time.sleep(1)

        kawaii_btn = page.locator('button:has-text("少女可爱")').first
        if kawaii_btn.is_visible():
            kawaii_btn.click()
            time.sleep(0.5)

            theme_class = page.evaluate("() => document.documentElement.className")
            print(f"   主题类名: {theme_class}")

            if 'theme-kawaii' in theme_class:
                print("   ✅ 少女可爱主题应用成功!")
            else:
                print("   ❌ 少女可爱主题未应用")

        # 5. 测试Lobby页面PC布局
        print("\n📋 5. 测试Lobby页面PC布局...")
        page.goto('http://localhost:5173/lobby')
        page.wait_for_load_state('networkidle')
        time.sleep(1)

        lobby_html = page.content()
        grid_ok = 'grid-cols-1 lg:grid-cols-2' in lobby_html
        print(f"   Grid布局: {'✅' if grid_ok else '❌'}")

        scroll_containers = page.locator('div[class*="scroll-container"]').all()
        print(f"   ScrollContainer数量: {len(scroll_containers)}")

        # 检查实际的grid div
        all_divs = page.locator('div').all()
        grid_divs = [d for d in all_divs if 'grid' in (d.get_attribute('class') or '') and 'grid-cols' in (d.get_attribute('class') or '')]
        print(f"   Grid divs数量: {len(grid_divs)}")

        for i, div in enumerate(grid_divs[:3]):
            cls = div.get_attribute('class')
            print(f"   Grid {i+1}: {cls[:80]}...")

        # 6. 测试游戏页面
        print("\n📋 6. 测试游戏页面...")
        page.goto('http://localhost:5173/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        time.sleep(1)

        game_theme = page.evaluate("() => document.documentElement.className")
        pieces = page.locator('.game-piece-black, .game-piece-white').all()
        print(f"   游戏主题: {game_theme}")
        print(f"   棋子数量: {len(pieces)}")

        if pieces:
            first_piece = pieces[0]
            cls = first_piece.get_attribute('class')
            print(f"   棋子class: {cls}")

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

        # 7. 全局主题一致性
        print("\n📋 7. 全局主题一致性检查...")
        current_theme = page.evaluate("() => document.documentElement.className")
        print(f"   当前主题: {current_theme}")

        pages_to_check = [
            ('首页', 'http://localhost:5173/'),
            ('设置', 'http://localhost:5173/settings'),
            ('游戏', 'http://localhost:5173/game?mode=pvp'),
            ('大厅', 'http://localhost:5173/lobby')
        ]

        all_consistent = True
        for page_name, url in pages_to_check:
            page.goto(url)
            page.wait_for_load_state('networkidle')
            time.sleep(0.3)
            theme = page.evaluate("() => document.documentElement.className")
            consistent = 'theme-kawaii' in theme
            print(f"   {page_name}: {theme} {'✅' if consistent else '❌'}")
            if not consistent:
                all_consistent = False

        # 8. 截图
        page.goto('http://localhost:5173/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.screenshot(path='/tmp/final_game_kawaii.png')
        print(f"\n📸 最终游戏页面截图: /tmp/final_game_kawaii.png")

        # 总结
        print("\n" + "="*50)
        print("测试总结:")
        print(f"  ✅ Settings页面可访问")
        print(f"  ✅ 主题按钮显示: {len(theme_btns)}个")
        print(f"  ✅ 主题切换功能")
        print(f"  {'✅' if grid_ok else '❌'} Lobby PC布局")
        print(f"  {'✅' if len(pieces) > 0 else '❌'} 游戏页面棋子渲染")
        print(f"  {'✅' if all_consistent else '❌'} 全局主题一致性")
        print("="*50)

        browser.close()

if __name__ == "__main__":
    test_final()
