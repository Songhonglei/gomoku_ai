from playwright.sync_api import sync_playwright
import time

def debug_cells():
    """调试单元格结构"""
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

        print("🔍 单元格详细分析...")

        # 获取z-10 grid的所有单元格
        cells_info = page.evaluate("""() => {
            // 找到z-10的grid
            const grids = document.querySelectorAll('div.grid');
            const z10Grid = Array.from(grids).find(g => {
                const classes = g.className || '';
                return classes.includes('z-10');
            });

            if (!z10Grid) return { found: false, reason: 'no z-10 grid' };

            const cells = z10Grid.querySelectorAll('div');
            const cellDetails = Array.from(cells).slice(0, 10).map((cell, idx) => ({
                index: idx,
                class: cell.className,
                style: cell.getAttribute('style') || '',
                children: cell.children.length,
                innerHTML: (cell.innerHTML || '').substring(0, 100),
                text: (cell.innerText || '').substring(0, 30)
            }));

            return {
                found: true,
                totalCells: cells.length,
                sampleCells: cellDetails
            };
        }""")

        if cells_info['found']:
            print(f"\n📋 z-10 grid有 {cells_info['totalCells']} 个单元格")
            print("\n前10个单元格:")
            for cell in cells_info['sampleCells']:
                print(f"  Cell {cell['index']}:")
                print(f"    Class: {cell['class']}")
                print(f"    Style: {cell['style']}")
                print(f"    Children: {cell['children']}")
                print(f"    InnerHTML: {cell['innerHTML']}")
                print(f"    Text: {cell['text']}")
                print()

        # 现在点击第一个单元格并观察变化
        print("\n📋 点击第一个单元格...")
        click_result = page.evaluate("""() => {
            const grids = document.querySelectorAll('div.grid');
            const z10Grid = Array.from(grids).find(g => (g.className || '').includes('z-10'));
            if (!z10Grid) return { success: false, reason: 'no grid' };

            const cells = z10Grid.querySelectorAll('div');
            if (cells.length === 0) return { success: false, reason: 'no cells' };

            const firstCell = cells[0];
            firstCell.click();
            return { success: true, clicked: true, cellCount: cells.length };
        }""")

        print(f"   点击结果: {click_result}")
        time.sleep(0.5)

        # 检查点击后单元格的变化
        print("\n📋 点击后单元格状态:")
        after_click = page.evaluate("""() => {
            const grids = document.querySelectorAll('div.grid');
            const z10Grid = Array.from(grids).find(g => (g.className || '').includes('z-10'));
            if (!z10Grid) return { found: false };

            const cells = z10Grid.querySelectorAll('div');
            const firstCell = cells[0];

            // 检查第一个单元格现在有什么
            return {
                cellCount: cells.length,
                firstCell: {
                    class: firstCell.className,
                    style: firstCell.getAttribute('style') || '',
                    children: firstCell.children.length,
                    innerHTML: (firstCell.innerHTML || '').substring(0, 200)
                },
                // 检查是否有任何game-piece元素
                pieceCount: document.querySelectorAll('[class*="game-piece"]').length,
                blackCount: document.querySelectorAll('.game-piece-black').length,
                whiteCount: document.querySelectorAll('.game-piece-white').length
            }
        }""")

        print(f"   单元格数量: {after_click['cellCount']}")
        print(f"   第一个单元格:")
        print(f"     Class: {after_click['firstCell']['class']}")
        print(f"     Style: {after_click['firstCell']['style']}")
        print(f"     Children: {after_click['firstCell']['children']}")
        print(f"     InnerHTML: {after_click['firstCell']['innerHTML']}")
        print(f"   棋子数量: {after_click['pieceCount']} (黑: {after_click['blackCount']}, 白: {after_click['whiteCount']})")

        # 检查store状态
        print("\n📋 Store状态:")
        store_state = page.evaluate("""() => {
            // 尝试通过React DevTools或全局对象访问store
            const keys = Object.keys(window).filter(k =>
                k.includes('store') || k.includes('Store') ||
                k.includes('zustand') || k.includes('game')
            );

            // 查找可能的game store
            let gameStore = null;
            for (let key of keys) {
                try {
                    const obj = window[key];
                    if (obj && typeof obj === 'object') {
                        const objKeys = Object.keys(obj);
                        if (objKeys.includes('gameState') || objKeys.includes('board')) {
                            gameStore = { key, keys: objKeys };
                            break;
                        }
                    }
                } catch (e) {}
            }

            return {
                potentialStores: keys.slice(0, 5),
                gameStore
            };
        }""")

        print(f"   Store keys: {store_state['potentialStores']}")
        print(f"   Game store: {store_state['gameStore']}")

        # 截图
        page.screenshot(path='/tmp/debug_cells.png')
        print(f"\n📸 截图: /tmp/debug_cells.png")

        browser.close()

if __name__ == "__main__":
    debug_cells()
