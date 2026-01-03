from playwright.sync_api import sync_playwright
import time

def debug_all_css():
    """检查所有CSS规则"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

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

        page.goto('http://localhost:5173/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        time.sleep(3)

        print("🔍 检查所有CSS规则...")

        # 获取所有CSS规则
        all_css = page.evaluate("""() => {
            const sheets = Array.from(document.styleSheets);
            const allRules = [];

            for (const sheet of sheets) {
                try {
                    // 只处理内联样式表（没有href的）
                    if (!sheet.href) {
                        for (const rule of sheet.cssRules) {
                            if (rule.selectorText) {
                                allRules.push(rule.selectorText);
                            }
                        }
                    }
                } catch (e) {}
            }

            return allRules;
        }""")

        print(f"\n📋 内联样式表共有 {len(all_css)} 条规则")

        # 查找包含game-piece的规则
        game_piece_rules = [r for r in all_css if 'game-piece' in r]
        print(f"\n📋 包含game-piece的规则 ({len(game_piece_rules)}):")
        for rule in game_piece_rules:
            print(f"   {rule}")

        # 查找包含theme-cyberpunk的规则
        cyberpunk_rules = [r for r in all_css if 'cyberpunk' in r.lower()]
        print(f"\n📋 包含cyberpunk的规则 ({len(cyberpunk_rules)}):")
        for rule in cyberpunk_rules:
            print(f"   {rule}")

        # 查找包含theme-kawaii的规则
        kawaii_rules = [r for r in all_css if 'kawaii' in r.lower()]
        print(f"\n📋 包含kawaii的规则 ({len(kawaii_rules)}):")
        for rule in kawaii_rules:
            print(f"   {rule}")

        # 检查是否有基础棋子样式
        base_rules = [r for r in all_css if 'game-piece-base' in r or 'game-piece-black' in r or 'game-piece-white' in r]
        print(f"\n📋 基础棋子样式规则 ({len(base_rules)}):")
        for rule in base_rules:
            print(f"   {rule}")

        # 检查body和html的完整class
        print("\n📋 页面class检查:")
        html_class = page.evaluate("() => document.documentElement.className")
        body_class = page.evaluate("() => document.body.className")
        print(f"   html class: '{html_class}'")
        print(f"   body class: '{body_class}'")

        # 现在点击并检查棋子是否出现
        print("\n📋 点击测试...")
        page.evaluate("""() => {
            const grids = document.querySelectorAll('div.grid');
            const z10Grid = Array.from(grids).find(g => (g.className || '').includes('z-10'));
            if (z10Grid) {
                const cells = z10Grid.querySelectorAll('div');
                if (cells.length > 112) {
                    cells[112].click();
                }
            }
        }""")
        time.sleep(0.5)

        # 检查棋子元素和它们的样式
        pieces = page.evaluate("""() => {
            const pieces = document.querySelectorAll('[class*="game-piece"]');
            return Array.from(pieces).map(p => {
                const styles = getComputedStyle(p);
                return {
                    class: p.className,
                    background: styles.background,
                    boxShadow: styles.boxShadow,
                    border: styles.border,
                    display: styles.display,
                    opacity: styles.opacity
                };
            });
        }""")

        print(f"\n📋 棋子元素 ({len(pieces)}):")
        for i, piece in enumerate(pieces):
            print(f"   棋子 {i+1}:")
            print(f"     Class: {piece['class']}")
            print(f"     Background: {piece['background']}")
            print(f"     BoxShadow: {piece['boxShadow']}")
            print(f"     Border: {piece['border']}")
            print(f"     Display: {piece['display']}")
            print(f"     Opacity: {piece['opacity']}")

        # 检查body的background样式
        print("\n📋 Body样式:")
        body_styles = page.evaluate("""() => {
            const styles = getComputedStyle(document.body);
            return {
                background: styles.background,
                backgroundColor: styles.backgroundColor
            };
        }""")
        print(f"   Body background: {body_styles['background']}")

        # 截图
        page.screenshot(path='/tmp/debug_all_css.png')
        print(f"\n📸 截图: /tmp/debug_all_css.png")

        browser.close()

if __name__ == "__main__":
    debug_all_css()
