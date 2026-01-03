from playwright.sync_api import sync_playwright
import time

def debug_piece_html():
    """检查实际渲染的棋子HTML和样式"""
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

        print("🔍 检查棋子HTML和样式...")

        # 点击中心位置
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

        # 检查主题类
        theme = page.evaluate("() => document.documentElement.className")
        print(f"   页面主题: {theme}")

        # 获取所有game-piece元素的详细信息
        pieces_info = page.evaluate("""() => {
            const pieces = document.querySelectorAll('[class*="game-piece"]');
            return Array.from(pieces).map(piece => {
                const styles = getComputedStyle(piece);
                const parent = piece.parentElement;
                const grandparent = parent ? parent.parentElement : null;

                return {
                    class: piece.className,
                    tag: piece.tagName,
                    children: piece.children.length,
                    parentClass: parent ? parent.className : 'none',
                    grandparentClass: grandparent ? grandparent.className : 'none',
                    computed: {
                        display: styles.display,
                        visibility: styles.visibility,
                        opacity: styles.opacity,
                        background: styles.background,
                        boxShadow: styles.boxShadow,
                        border: styles.border,
                        width: styles.width,
                        height: styles.height,
                        position: styles.position,
                        zIndex: styles.zIndex
                    },
                    innerHTML: (piece.innerHTML || '').substring(0, 200)
                };
            });
        }""")

        print(f"\n📋 找到 {len(pieces_info)} 个棋子元素:")
        for i, piece in enumerate(pieces_info):
            print(f"\n  棋子 {i+1}:")
            print(f"    Class: {piece['class']}")
            print(f"    Parent: {piece['parentClass']}")
            print(f"    Grandparent: {piece['grandparentClass']}")
            print(f"    Display: {piece['computed']['display']}")
            print(f"    Visibility: {piece['computed']['visibility']}")
            print(f"    Opacity: {piece['computed']['opacity']}")
            print(f"    Background: {piece['computed']['background']}")
            print(f"    BoxShadow: {piece['computed']['boxShadow']}")
            print(f"    Border: {piece['computed']['border']}")
            print(f"    InnerHTML: {piece['innerHTML']}")

        # 检查CSS规则是否应用
        print("\n📋 检查CSS规则:")
        css_rules = page.evaluate("""() => {
            const sheets = Array.from(document.styleSheets);
            const relevantRules = [];

            for (const sheet of sheets) {
                try {
                    for (const rule of sheet.cssRules) {
                        if (rule.selectorText && (
                            rule.selectorText.includes('.game-piece-black') ||
                            rule.selectorText.includes('.game-piece-white') ||
                            rule.selectorText.includes('.theme-cyberpunk .game-piece')
                        )) {
                            relevantRules.push({
                                selector: rule.selectorText,
                                css: rule.cssText
                            });
                        }
                    }
                } catch (e) {
                    // 跨域样式表无法访问
                }
            }
            return relevantRules;
        }""")

        print(f"   找到 {len(css_rules)} 条相关CSS规则:")
        for rule in css_rules[:10]:
            print(f"     {rule['selector']}: {rule['css'][:100]}...")

        # 检查第一个单元格的完整HTML
        print("\n📋 第一个单元格的完整HTML:")
        cell_html = page.evaluate("""() => {
            const grids = document.querySelectorAll('div.grid');
            const z10Grid = Array.from(grids).find(g => (g.className || '').includes('z-10'));
            if (!z10Grid) return null;
            const cells = z10Grid.querySelectorAll('div');
            if (cells.length === 0) return null;
            return cells[0].outerHTML;
        }""")

        print(f"   {cell_html}")

        # 检查是否有任何透明度问题
        print("\n📋 检查透明度问题:")
        transparency_check = page.evaluate("""() => {
            const pieces = document.querySelectorAll('[class*="game-piece"]');
            const issues = [];

            for (let piece of pieces) {
                const styles = getComputedStyle(piece);
                const parent = piece.parentElement;
                const parentStyles = parent ? getComputedStyle(parent) : null;

                if (styles.opacity === '0') {
                    issues.push('Piece has opacity 0');
                }
                if (styles.display === 'none') {
                    issues.push('Piece has display none');
                }
                if (styles.visibility === 'hidden') {
                    issues.push('Piece has visibility hidden');
                }
                if (parentStyles && parentStyles.opacity === '0') {
                    issues.push('Parent has opacity 0');
                }
                if (parentStyles && parentStyles.display === 'none') {
                    issues.push('Parent has display none');
                }
            }

            return {
                pieceCount: pieces.length,
                issues: issues
            };
        }""")

        print(f"   棋子数量: {transparency_check['pieceCount']}")
        print(f"   透明度问题: {transparency_check['issues']}")

        # 截图
        page.screenshot(path='/tmp/debug_piece_html.png')
        print(f"\n📸 截图: /tmp/debug_piece_html.png")

        browser.close()

if __name__ == "__main__":
    debug_piece_html()
