from playwright.sync_api import sync_playwright
import time

def test_game_render():
    """测试游戏页面渲染"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🚀 测试游戏页面渲染...")

        # 1. 启用游客模式
        page.goto('http://localhost:5173/auth')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.locator('text="以游客身份进入"').click()
        time.sleep(1)

        # 2. 设置赛博朋克主题
        page.goto('http://localhost:5173/settings')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.locator('button:has-text("赛博朋克")').click()
        time.sleep(0.5)

        # 3. 访问游戏页面
        print("\n📋 访问游戏页面...")
        page.goto('http://localhost:5173/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        time.sleep(2)

        # 4. 检查页面结构
        content = page.content()
        print(f"   页面内容长度: {len(content)}")

        # 检查GameBoard容器
        game_board = page.locator('.texture-wood').first
        if game_board.is_visible():
            print("   ✅ 找到GameBoard容器(texture-wood)")

            # 检查棋盘上的星位
            stars = page.locator('div[class*="bg-amber-900"]').all()
            print(f"   星位数量: {len(stars)}")

            # 检查棋盘网格
            grid = page.locator('div[style*="linear-gradient"]').first
            if grid.is_visible():
                print("   ✅ 棋盘网格线已渲染")
            else:
                print("   ❌ 棋盘网格线未找到")

        else:
            print("   ❌ 未找到GameBoard容器")

        # 5. 检查主题类名
        theme_class = page.evaluate("() => document.documentElement.className")
        print(f"   主题类名: {theme_class}")

        # 6. 检查CSS变量
        css_vars = page.evaluate("""() => {
            const root = document.documentElement;
            const styles = getComputedStyle(root);
            return {
                boardLine: styles.getPropertyValue('--board-line-color'),
                whiteShadow: styles.getPropertyValue('--white-piece-inset-shadow'),
                blackGlow: styles.getPropertyValue('--black-piece-glow')
            }
        }""")
        print(f"   CSS变量: {css_vars}")

        # 7. 检查GamePiece组件是否可用
        game_pieces = page.locator('.game-piece-base').all()
        print(f"   GamePiece基础类元素: {len(game_pieces)}")

        # 8. 模拟点击落子，测试棋子渲染
        print("\n📋 测试落子渲染...")
        # 找到棋盘中心区域并点击
        board_cells = page.locator('div[style*="grid-template-columns"]').all()
        print(f"   棋盘网格单元格: {len(board_cells)}")

        # 尝试点击中心位置 (7,7)
        # 找到可点击的单元格区域
        clickable_cells = page.locator('div[style*="grid-template-columns"] div[style*="cursor-pointer"]').all()
        print(f"   可点击单元格: {len(clickable_cells)}")

        # 点击中心附近的单元格
        center_index = 7 * 15 + 7
        if len(clickable_cells) > center_index:
            center_cell = clickable_cells[center_index]
        elif clickable_cells:
            center_cell = clickable_cells[len(clickable_cells) // 2]
        else:
            center_cell = None
        if center_cell.is_visible():
            print("   ✅ 找到中心单元格，点击...")
            center_cell.click()
            time.sleep(0.5)

            # 检查是否出现棋子
            pieces_after_click = page.locator('.game-piece-black, .game-piece-white').all()
            print(f"   落子后棋子数量: {len(pieces_after_click)}")

            if pieces_after_click:
                first_piece = pieces_after_click[0]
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
                print(f"   棋子计算样式: {piece_styles}")

        # 9. 截图
        page.screenshot(path='/tmp/game_render_test.png')
        print(f"\n📸 游戏页面截图: /tmp/game_render_test.png")

        browser.close()
        print("\n✅ 测试完成！")

if __name__ == "__main__":
    test_game_render()
