from playwright.sync_api import sync_playwright
import time

def test_theme_system():
    """测试主题系统 - 在服务器已启动的情况下运行"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🚀 开始测试主题系统...")

        # 1. 测试Settings页面主题选择
        print("\n📋 1. 测试Settings页面主题选择...")
        page.goto('http://localhost:5173/settings')
        page.wait_for_load_state('networkidle')
        time.sleep(2)

        content = page.content()
        print(f"   页面内容长度: {len(content)}")

        theme_keywords = ['赛博', '朋克', '可爱', '少女', 'Cyberpunk', 'Kawaii', '主题', 'Theme']
        found_keywords = [kw for kw in theme_keywords if kw in content]
        print(f"   找到主题关键词: {found_keywords}")

        # 2. 测试赛博朋克主题
        print("\n🎨 2. 测试赛博朋克主题...")
        try:
            cyber_btn = page.locator('button:has-text("赛博"), button:has-text("Cyberpunk")').first
            if cyber_btn.is_visible():
                print("   ✅ 找到赛博朋克按钮，点击...")
                cyber_btn.click()
                time.sleep(1)

                theme_class = page.evaluate("() => document.documentElement.className")
                print(f"   主题类名: {theme_class}")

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

                    if 'theme-cyberpunk' in game_theme:
                        print("   ✅ 赛博朋克主题已应用!")
                    else:
                        print("   ❌ 赛博朋克主题未应用")

                page.screenshot(path='/tmp/test_cyberpunk.png')
                print("   📸 赛博朋克截图已保存")
            else:
                print("   ❌ 未找到赛博朋克按钮")
        except Exception as e:
            print(f"   ❌ 赛博朋克测试错误: {e}")

        # 3. 测试少女可爱主题
        print("\n📋 3. 测试少女可爱主题...")
        try:
            page.goto('http://localhost:5173/settings')
            page.wait_for_load_state('networkidle')
            time.sleep(1)

            kawaii_btn = page.locator('button:has-text("可爱"), button:has-text("少女"), button:has-text("Kawaii")').first
            if kawaii_btn.is_visible():
                print("   ✅ 找到少女可爱按钮，点击...")
                kawaii_btn.click()
                time.sleep(1)

                theme_class = page.evaluate("() => document.documentElement.className")
                print(f"   主题类名: {theme_class}")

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

                    if 'theme-kawaii' in game_theme:
                        print("   ✅ 少女可爱主题已应用!")
                    else:
                        print("   ❌ 少女可爱主题未应用")

                page.screenshot(path='/tmp/test_kawaii.png')
                print("   📸 少女可爱截图已保存")
            else:
                print("   ❌ 未找到少女可爱按钮")
        except Exception as e:
            print(f"   ❌ 少女可爱测试错误: {e}")

        # 4. 测试Lobby页面PC布局
        print("\n📋 4. 测试Lobby页面PC布局...")
        try:
            page.goto('http://localhost:5173/lobby')
            page.wait_for_load_state('networkidle')
            time.sleep(1)

            lobby_html = page.content()
            if 'grid-cols-1 lg:grid-cols-2' in lobby_html:
                print("   ✅ Lobby有正确的grid布局类")
            else:
                print("   ❌ Lobby grid类未找到")

            scroll_containers = page.locator('div[class*="scroll-container"]').all()
            print(f"   找到 {len(scroll_containers)} 个scroll-container元素")

            all_divs = page.locator('div').all()
            grid_divs = [d for d in all_divs if 'grid' in (d.get_attribute('class') or '')]
            print(f"   包含'grid'的div数量: {len(grid_divs)}")

            for i, div in enumerate(grid_divs[:3]):
                cls = div.get_attribute('class')
                if cls and 'grid' in cls:
                    print(f"   Grid div {i+1}: {cls[:100]}...")

            page.screenshot(path='/tmp/test_lobby.png')
            print("   📸 Lobby截图已保存")
        except Exception as e:
            print(f"   ❌ Lobby测试错误: {e}")

        # 5. 测试主题全局性
        print("\n📋 5. 测试主题全局性...")
        try:
            page.goto('http://localhost:5173/settings')
            page.wait_for_load_state('networkidle')
            time.sleep(1)

            cyber_btn = page.locator('button:has-text("赛博"), button:has-text("Cyberpunk")').first
            if cyber_btn.is_visible():
                cyber_btn.click()
                time.sleep(1)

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
                if 'theme-cyberpunk' in theme_class:
                    print(f"   ✅ {page_name} 主题一致")
                else:
                    print(f"   ❌ {page_name} 主题不一致")
        except Exception as e:
            print(f"   ❌ 全局性测试错误: {e}")

        # 6. 检查CSS变量
        print("\n📋 6. 检查CSS变量...")
        try:
            page.goto('http://localhost:5173/game?mode=pvp')
            page.wait_for_load_state('networkidle')
            time.sleep(1)

            cyberpunk_vars = page.evaluate("""() => {
                const root = document.documentElement;
                return {
                    bg: getComputedStyle(root).getPropertyValue('--color-dark-bg'),
                    primary: getComputedStyle(root).getPropertyValue('--ui-primary'),
                    secondary: getComputedStyle(root).getPropertyValue('--ui-secondary')
                }
            }""")
            print(f"   赛博朋克CSS变量: {cyberpunk_vars}")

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

        except Exception as e:
            print(f"   ❌ CSS变量检查错误: {e}")

        browser.close()
        print("\n✅ 所有测试完成！")

if __name__ == "__main__":
    test_theme_system()
