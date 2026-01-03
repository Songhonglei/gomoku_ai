from playwright.sync_api import sync_playwright
import time

def debug_grid_structure():
    """调试网格结构"""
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

        print("🔍 详细网格结构分析...")

        # 获取所有grid的详细信息
        grid_details = page.evaluate("""() => {
            const allDivs = document.querySelectorAll('div');
            const grids = [];

            for (let div of allDivs) {
                const className = div.className || '';
                const style = div.getAttribute('style') || '';

                // 查找包含grid的div
                if (className.includes('grid') || style.includes('grid-template')) {
                    grids.push({
                        className: className,
                        style: style,
                        children: div.children.length,
                        parent: div.parentElement ? div.parentElement.className : 'no-parent',
                        id: div.id || '',
                        hasCursor: className.includes('cursor-pointer') || style.includes('cursor-pointer'),
                        zIndex: style.match(/z-(\d+)/) ? style.match(/z-(\d+)/)[1] : 'none',
                        position: style.includes('absolute') ? 'absolute' : 'relative'
                    });
                }
            }

            return grids;
        }""")

        print(f"\n📋 找到 {len(grid_details)} 个grid容器:")
        for i, grid in enumerate(grid_details):
            print(f"\n  Grid {i+1}:")
            print(f"    Class: {grid['className'][:100]}")
            print(f"    Style: {grid['style'][:100]}")
            print(f"    Children: {grid['children']}")
            print(f"    Parent: {grid['parent'][:50]}")
            print(f"    Has Cursor: {grid['hasCursor']}")
            print(f"    Z-Index: {grid['zIndex']}")
            print(f"    Position: {grid['position']}")

        # 检查GameBoard内部的完整结构
        print("\n📋 GameBoard内部完整结构:")
        gameboard_structure = page.evaluate("""() => {
            const board = document.querySelector('.texture-wood');
            if (!board) return null;

            function describeElement(el, depth = 0) {
                if (depth > 3) return null; // 限制深度

                const className = el.className || '';
                const style = el.getAttribute('style') || '';
                const tag = el.tagName;

                // 只显示重要的元素
                if (!className.includes('grid') && !className.includes('piece') &&
                    !style.includes('grid-template') && !style.includes('cursor-pointer') &&
                    !className.includes('border') && !className.includes('inset')) {
                    return null;
                }

                const result = {
                    tag: tag,
                    class: className.substring(0, 80),
                    style: style.substring(0, 80),
                    children: el.children.length
                };

                if (el.children.length > 0 && depth < 2) {
                    result.childDetails = [];
                    for (let child of el.children) {
                        const childDesc = describeElement(child, depth + 1);
                        if (childDesc) result.childDetails.push(childDesc);
                    }
                }

                return result;
            }

            return describeElement(board);
        }""")

        print(f"   {gameboard_structure}")

        # 检查是否有任何点击事件处理
        print("\n📋 检查点击事件:")
        click_events = page.evaluate("""() => {
            const grids = document.querySelectorAll('div[style*="grid-template-columns"]');
            const clickable = Array.from(grids).find(g => {
                const style = g.getAttribute('style') || '';
                return style.includes('z-10');
            });

            if (!clickable) return { found: false, reason: 'no z-10 grid' };

            // 检查前几个单元格
            const cells = clickable.querySelectorAll('div');
            const cellInfo = Array.from(cells.slice(0, 5)).map(cell => ({
                class: cell.className,
                style: cell.getAttribute('style') || '',
                hasClick: cell.onclick !== null,
                pointerEvents: (cell.getAttribute('style') || '').includes('pointer-events')
            }));

            return {
                found: true,
                totalCells: cells.length,
                sampleCells: cellInfo
            };
        }""")

        print(f"   点击检查: {click_events}")

        # 检查React组件树
        print("\n📋 React组件树检查:")
        react_tree = page.evaluate("""() => {
            // 检查是否有React组件的data属性
            const elementsWithReactData = document.querySelectorAll('[data-reactroot], [data-reactid], [data-testid]');
            return {
                count: elementsWithReactData.length,
                examples: Array.from(elementsWithReactData).slice(0, 5).map(el => ({
                    tag: el.tagName,
                    attrs: Array.from(el.attributes).filter(a => a.name.startsWith('data-')).map(a => `${a.name}=${a.value}`)
                }))
            }
        }""")

        print(f"   React元素: {react_tree}")

        # 截图
        page.screenshot(path='/tmp/debug_grid.png')
        print(f"\n📸 截图: /tmp/debug_grid.png")

        browser.close()

if __name__ == "__main__":
    debug_grid_structure()
