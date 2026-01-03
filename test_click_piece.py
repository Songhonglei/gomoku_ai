from playwright.sync_api import sync_playwright
import time

def test_click_piece():
    """测试点击落子后棋子渲染"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🚀 测试点击落子...")

        # 启用游客模式并设置赛博朋克主题
        page.goto('http://localhost:5173/auth')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.locator('text="以游客身份进入"').click()
        time.sleep(1)

        page.goto('http://localhost:5173/settings')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.locator('button:has-text("赛博朋克")').click()
        time.sleep(0.5)

        # 访问游戏页面
        page.goto('http://localhost:5173/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        time.sleep(2)

        print("\n📋 初始状态:")
        pieces = page.locator('.game-piece-black, .game-piece-white').all()
        print(f"   棋子数量: {len(pieces)}")

        # 点击中心位置 (7,7)
        print("\n📋 点击中心位置...")
        center_cell = page.evaluate("""() => {
            // 找到第8行第8列的单元格 (索引从0开始)
            const grids = document.querySelectorAll('div[style*="grid-template-columns"]');
            const clickableGrid = Array.from(grids).find(g => {
                const style = g.getAttribute('style') || '';
                return style.includes('z-10');
            });
            if (!clickableGrid) return null;
            const cells = clickableGrid.querySelectorAll('div[style*="cursor-pointer"]');
            // 7*15 + 7 = 112
            if (cells.length > 112) {
                return cells[112];
            }
            return cells[0];
        }""")

        if center_cell:
            page.evaluate("(element) => element && element.click()", center_cell)
            time.sleep(0.5)
            print("   ✅ 点击完成")

            # 检查棋子
            pieces_after = page.locator('.game-piece-black, .game-piece-white').all()
            print(f"   落子后棋子数量: {len(pieces_after)}")

            if pieces_after:
                first_piece = pieces_after[0]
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
                print(f"   棋子样式: {piece_styles}")

                # 检查赛博朋克主题的特殊效果
                if piece_styles:
                    if 'rgba(255, 0, 255' in piece_styles.boxShadow or 'rgba(0, 255, 255' in piece_styles.boxShadow:
                        print("   ✅ 赛博朋克霓虹光晕效果已应用!")
                    else:
                        print("   ⚠️ 可能没有赛博朋克光晕效果")

        # 再点击一个位置测试白棋
        print("\n📋 点击另一个位置测试白棋...")
        another_cell = page.evaluate("""() => {
            const grids = document.querySelectorAll('div[style*="grid-template-columns"]');
            const clickableGrid = Array.from(grids).find(g => {
                const style = g.getAttribute('style') || '';
                return style.includes('z-10');
            });
            if (!clickableGrid) return null;
            const cells = clickableGrid.querySelectorAll('div[style*="cursor-pointer"]');
            // 7*15 + 8 = 113
            if (cells.length > 113) {
                return cells[113];
            }
            return cells[1];
        }""")

        if another_cell:
            page.evaluate("(element) => element && element.click()", another_cell)
            time.sleep(0.5)

            pieces_final = page.locator('.game-piece-black, .game-piece-white').all()
            print(f"   最终棋子数量: {len(pieces_final)}")

            # 检查黑白棋子
            black_pieces = page.locator('.game-piece-black').all()
            white_pieces = page.locator('.game-piece-white').all()
            print(f"   黑棋: {len(black_pieces)}, 白棋: {len(white_pieces)}")

        # 截图
        page.screenshot(path='/tmp/test_pieces.png')
        print(f"\n📸 截图: /tmp/test_pieces.png")

        # 检查主题一致性
        theme_class = page.evaluate("() => document.documentElement.className")
        print(f"\n📋 页面主题: {theme_class}")

        browser.close()
        print("\n✅ 测试完成！")

if __name__ == "__main__":
    test_click_piece()
