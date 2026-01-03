from playwright.sync_api import sync_playwright
import time

def test_click_and_verify():
    """测试点击落子并验证棋子渲染和主题效果"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🚀 测试点击落子和主题效果...")

        # 启用游客模式
        page.goto('http://localhost:5173/auth')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.locator('text="以游客身份进入"').click()
        time.sleep(1)

        # 测试赛博朋克主题
        print("\n📋 测试赛博朋克主题...")
        page.goto('http://localhost:5173/settings')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.locator('button:has-text("赛博朋克")').click()
        time.sleep(0.5)

        page.goto('http://localhost:5173/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        time.sleep(2)

        # 检查主题是否应用
        theme_class = page.evaluate("() => document.documentElement.className")
        print(f"   当前主题: {theme_class}")

        # 检查GameBoard是否存在
        board_exists = page.evaluate("() => !!document.querySelector('.texture-wood')")
        print(f"   GameBoard存在: {board_exists}")

        if not board_exists:
            print("   ❌ GameBoard不存在！")
            browser.close()
            return

        # 点击中心位置 (7,7)
        print("\n📋 点击中心位置 (7,7)...")
        center_cell = page.evaluate("""() => {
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

            # 检查棋子是否出现
            pieces = page.locator('.game-piece-black, .game-piece-white').all()
            print(f"   棋子数量: {len(pieces)}")

            if pieces:
                # 检查第一个棋子的class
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
                        border: styles.border,
                        display: styles.display,
                        width: styles.width,
                        height: styles.height,
                        opacity: styles.opacity,
                        visibility: styles.visibility
                    }
                }""")

                print(f"   棋子样式: {piece_styles}")

                # 检查赛博朋克光晕效果
                if piece_styles and piece_styles['boxShadow']:
                    if 'rgba(255, 0, 255' in piece_styles['boxShadow'] or 'rgba(0, 255, 255' in piece_styles['boxShadow']:
                        print("   ✅ 赛博朋克霓虹光晕效果已应用!")
                    else:
                        print("   ⚠️ 可能没有赛博朋克光晕效果")

                # 检查是否有::before伪元素（通过检查是否有额外的光晕）
                has_before = page.evaluate("""() => {
                    const piece = document.querySelector('.game-piece-black');
                    if (!piece) return false;
                    // 通过检查是否有额外的样式或通过其他方式
                    const styles = getComputedStyle(piece);
                    // 赛博朋克主题应该有强烈的box-shadow
                    return styles.boxShadow && styles.boxShadow.includes('25px');
                }""")
                print(f"   赛博朋克光晕检测: {has_before}")

            else:
                print("   ❌ 没有找到棋子！")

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

            # 检查白棋样式
            if white_pieces:
                white_cls = white_pieces[0].get_attribute('class')
                print(f"   白棋class: {white_cls}")

                white_styles = page.evaluate("""() => {
                    const piece = document.querySelector('.game-piece-white');
                    if (!piece) return null;
                    const styles = getComputedStyle(piece);
                    return {
                        background: styles.background,
                        boxShadow: styles.boxShadow,
                        border: styles.border
                    }
                }""")
                print(f"   白棋样式: {white_styles}")

        # 截图
        page.screenshot(path='/tmp/test_pieces_final.png')
        print(f"\n📸 截图: /tmp/test_pieces_final.png")

        # 检查HTML中是否有game-piece元素
        html_check = page.evaluate("""() => {
            const pieces = document.querySelectorAll('[class*="game-piece"]');
            return {
                total: pieces.length,
                black: document.querySelectorAll('.game-piece-black').length,
                white: document.querySelectorAll('.game-piece-white').length,
                html: Array.from(pieces).map(p => p.outerHTML.substring(0, 200)).slice(0, 3)
            }
        }""")
        print(f"\n📋 HTML中的棋子元素: {html_check}")

        browser.close()
        print("\n✅ 测试完成！")

if __name__ == "__main__":
    test_click_and_verify()
