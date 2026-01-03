from playwright.sync_api import sync_playwright
import time

def debug_piece_styles():
    """调试棋子样式问题"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🔍 调试棋子样式...")

        # 启用游客模式
        page.goto('http://localhost:5173/auth')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.locator('text="以游客身份进入"').click()
        time.sleep(1)

        # 测试古典主题
        print("\n📋 测试古典主题...")
        page.goto('http://localhost:5173/settings')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.locator('button:has-text("古典")').click()
        time.sleep(0.5)

        page.goto('http://localhost:5173/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        time.sleep(1)

        # 检查主题类
        theme = page.evaluate("() => document.documentElement.className")
        print(f"   主题: {theme}")

        # 检查GamePiece的CSS规则
        css_rules = page.evaluate("""() => {
            const sheets = Array.from(document.styleSheets);
            const rules = [];
            for (const sheet of sheets) {
                try {
                    for (const rule of sheet.cssRules) {
                        if (rule.selectorText && (
                            rule.selectorText.includes('.game-piece-black') ||
                            rule.selectorText.includes('.game-piece-white') ||
                            rule.selectorText.includes('theme-classic') && rule.selectorText.includes('game-piece')
                        )) {
                            rules.push({
                                selector: rule.selectorText,
                                css: rule.cssText
                            });
                        }
                    }
                } catch (e) {}
            }
            return rules;
        }""")
        print(f"   相关CSS规则: {len(css_rules)}")
        for rule in css_rules[:10]:
            print(f"     {rule['selector']}: {rule['css'][:100]}...")

        # 检查GameBoard是否渲染
        board_exists = page.evaluate("() => !!document.querySelector('.texture-wood')")
        print(f"   GameBoard存在: {board_exists}")

        # 检查是否有棋子元素（即使为空）
        piece_container = page.evaluate("""() => {
            const grid = document.querySelector('div[style*="z-10"][style*="grid-template-columns"]');
            return grid ? grid.children.length : 0;
        }""")
        print(f"   棋盘单元格数量: {piece_container}")

        # 检查第一个单元格的样式
        first_cell_style = page.evaluate("""() => {
            const grid = document.querySelector('div[style*="z-10"][style*="grid-template-columns"]');
            if (!grid || grid.children.length === 0) return null;
            const first = grid.children[0];
            return {
                class: first.className,
                style: first.getAttribute('style'),
                children: first.children.length,
                innerHTML: first.innerHTML.substring(0, 200)
            }
        }""")
        print(f"   第一个单元格: {first_cell_style}")

        # 检查是否有GamePiece组件的class
        has_piece_class = page.evaluate("""() => {
            const elements = document.querySelectorAll('[class*="game-piece"]');
            return elements.length;
        }""")
        print(f"   有game-piece class的元素: {has_piece_class}")

        # 检查所有class包含game的元素
        game_elements = page.evaluate("""() => {
            const elements = document.querySelectorAll('[class*="game-"]');
            return Array.from(elements).map(el => ({
                class: el.className,
                tag: el.tagName
            })).slice(0, 10);
        }""")
        print(f"   包含game-的元素: {game_elements}")

        # 截图
        page.screenshot(path='/tmp/debug_pieces.png')
        print(f"\n📸 截图: /tmp/debug_pieces.png")

        browser.close()

if __name__ == "__main__":
    debug_piece_styles()
