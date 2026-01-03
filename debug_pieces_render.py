from playwright.sync_api import sync_playwright
import time

def debug_pieces_render():
    """调试棋子渲染问题"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🔍 调试棋子渲染...")

        # 启用游客模式
        page.goto('http://localhost:5173/auth')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.locator('text="以游客身份进入"').click()
        time.sleep(1)

        # 访问游戏页面
        page.goto('http://localhost:5173/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        time.sleep(3)

        print("\n📋 检查GameBoard和棋子...")

        # 1. 检查GameBoard是否存在
        board_exists = page.evaluate("() => !!document.querySelector('.texture-wood')")
        print(f"   GameBoard存在: {board_exists}")

        if board_exists:
            # 2. 获取GameBoard完整HTML
            board_html = page.evaluate("() => document.querySelector('.texture-wood').outerHTML")
            print(f"   GameBoard HTML长度: {len(board_html)}")

            # 3. 检查是否有game-piece相关class
            has_piece_class = 'game-piece' in board_html
            print(f"   包含game-piece: {has_piece_class}")

            # 4. 检查所有div的class，找可能的棋子
            all_divs_info = page.evaluate("""() => {
                const divs = document.querySelectorAll('div');
                return Array.from(divs).map(d => {
                    const cls = d.className || '';
                    return {
                        class: cls,
                        hasChildren: d.children.length,
                        text: (d.innerText || '').substring(0, 20)
                    };
                }).filter(item =>
                    item.class.includes('game') ||
                    item.class.includes('piece') ||
                    item.class.includes('black') ||
                    item.class.includes('white') ||
                    item.class.includes('cyber') ||
                    item.class.includes('kawaii')
                );
            }""")

            print(f"   包含game/piece/color的div数量: {len(all_divs_info)}")
            for i, info in enumerate(all_divs_info[:15]):
                print(f"     {i+1}. {info['class'][:80]} (children: {info['hasChildren']}, text: '{info['text']}')")

            # 5. 检查grid容器内部的元素
            grid_info = page.evaluate("""() => {
                const grids = document.querySelectorAll('div[style*="grid-template-columns"]');
                return Array.from(grids).map(grid => {
                    const children = Array.from(grid.children).map(child => ({
                        class: child.className,
                        style: child.getAttribute('style') || '',
                        children: child.children.length,
                        innerHTML: (child.innerHTML || '').substring(0, 100)
                    }));
                    return {
                        class: grid.className,
                        style: grid.getAttribute('style') || '',
                        totalChildren: grid.children.length,
                        children: children.slice(0, 3)  // 只看前3个
                    };
                });
            }""")

            print(f"\n   Grid容器信息: {len(grid_info)}个")
            for i, grid in enumerate(grid_info):
                print(f"     Grid {i+1}: {grid['class'][:50]}")
                print(f"       总子元素: {grid['totalChildren']}")
                for j, child in enumerate(grid['children']):
                    print(f"       子元素 {j+1}: {child['class'][:60]} (children: {child['children']})")

            # 6. 检查是否有任何带样式的元素
            styled_elements = page.evaluate("""() => {
                const all = document.querySelectorAll('*');
                const result = [];
                for (let el of all) {
                    const cls = el.className || '';
                    const style = el.getAttribute('style') || '';
                    if (style.includes('radial-gradient') || style.includes('background:') ||
                        cls.includes('piece') || cls.includes('black') || cls.includes('white')) {
                        result.push({
                            tag: el.tagName,
                            class: cls.substring(0, 60),
                            style: style.substring(0, 80)
                        });
                    }
                }
                return result.slice(0, 10);
            }""")

            print(f"\n   带样式的元素: {len(styled_elements)}")
            for el in styled_elements:
                print(f"     {el['tag']}: {el['class']} | {el['style']}")

        # 7. 检查store中的board状态
        board_state = page.evaluate("""() => {
            // 尝试查找zustand store
            const keys = Object.keys(window).filter(k => k.includes('store') || k.includes('Store'));
            if (keys.length > 0) {
                // 尝试访问可能的store对象
                for (let key of keys) {
                    try {
                        const obj = window[key];
                        if (obj && typeof obj === 'object') {
                            // 查找board相关属性
                            const objKeys = Object.keys(obj);
                            const boardKey = objKeys.find(k => k.includes('board') || k.includes('Board'));
                            if (boardKey) {
                                return { store: key, boardKey, value: obj[boardKey] };
                            }
                        }
                    } catch (e) {}
                }
            }
            return { found: false };
        }""")

        print(f"\n   Store中的board状态: {board_state}")

        # 8. 检查页面上是否有任何"棋"字
        chess_text = page.evaluate("""() => {
            const bodyText = document.body.innerText;
            const matches = bodyText.match(/[棋子黑白]/g);
            return matches ? matches.length : 0;
        }""")

        print(f"   页面上的棋类文字数量: {chess_text}")

        # 截图
        page.screenshot(path='/tmp/debug_pieces_render.png')
        print(f"\n📸 截图: /tmp/debug_pieces_render.png")

        browser.close()

if __name__ == "__main__":
    debug_pieces_render()
