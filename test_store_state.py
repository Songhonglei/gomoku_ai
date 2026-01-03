from playwright.sync_api import sync_playwright
import time

def test_store_state():
    """测试store状态"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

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

        print("📋 检查store状态...")

        # 1. 检查URL参数
        url = page.url
        print(f"   当前URL: {url}")

        # 2. 尝试访问全局store（如果暴露了）
        store_state = page.evaluate("""() => {
            // 尝试查找可能的store对象
            const keys = Object.keys(window).filter(k =>
                k.includes('store') || k.includes('Store') || k.includes('zustand')
            );

            // 尝试查找React相关
            const reactRoots = document.querySelectorAll('[data-reactroot], [data-reactid]');

            // 检查是否有任何状态管理
            const stateKeys = Object.keys(window).filter(k =>
                k.includes('state') || k.includes('State')
            );

            return {
                storeKeys: keys,
                reactRoots: reactRoots.length,
                stateKeys: stateKeys,
                hasRedux: !!window.__REDUX_STORE__,
                hasZustand: keys.length > 0
            }
        }""")
        print(f"   Store状态: {store_state}")

        # 3. 检查localStorage
        local_storage = page.evaluate("""() => {
            return {
                theme: localStorage.getItem('gomoku_theme'),
                guest: localStorage.getItem('gomoku_guest')
            }
        }""")
        print(f"   localStorage: {local_storage}")

        # 4. 检查页面是否显示了游戏界面
        page_content = page.content()
        has_game_text = '对弈中' in page_content or '双人对战' in page_content
        has_timer = '对局计时' in page_content
        has_board = 'texture-wood' in page_content

        print(f"   页面显示游戏界面: {has_game_text}")
        print(f"   显示计时器: {has_timer}")
        print(f"   显示棋盘: {has_board}")

        # 5. 检查GameBoard的子元素
        board_children = page.evaluate("""() => {
            const board = document.querySelector('.texture-wood');
            if (!board) return { found: false };

            // 找到内部的grid容器
            const grids = board.querySelectorAll('div[class*="grid"]');
            const gridInfo = Array.from(grids).map(g => ({
                class: g.className,
                children: g.children.length,
                style: g.getAttribute('style') || ''
            }));

            return {
                found: true,
                grids: gridInfo
            }
        }""")
        print(f"   GameBoard内部结构: {board_children}")

        # 6. 检查是否有任何包含颜色的元素
        color_elements = page.evaluate("""() => {
            const all = document.querySelectorAll('*');
            const colored = [];
            for (let el of all) {
                const cls = el.className || '';
                if (cls.includes('black') || cls.includes('white') ||
                    cls.includes('cyber') || cls.includes('kawaii')) {
                    colored.push({
                        tag: el.tagName,
                        class: cls.substring(0, 80),
                        text: el.innerText.substring(0, 30)
                    });
                }
            }
            return colored.slice(0, 10);
        }""")
        print(f"   颜色相关元素: {color_elements}")

        # 7. 检查所有div的class，找grid
        all_divs = page.evaluate("""() => {
            const divs = document.querySelectorAll('div');
            const grids = [];
            for (let div of divs) {
                const cls = div.className || '';
                if (cls.includes('grid') && cls.includes('cols')) {
                    grids.push({
                        class: cls.substring(0, 100),
                        children: div.children.length
                    });
                }
            }
            return grids;
        }""")
        print(f"   所有grid div: {all_divs}")

        # 截图
        page.screenshot(path='/tmp/store_state.png')
        print(f"\n📸 截图: /tmp/store_state.png")

        browser.close()

if __name__ == "__main__":
    test_store_state()
