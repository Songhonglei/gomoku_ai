from playwright.sync_api import sync_playwright
import time

def debug_console():
    """调试控制台错误和React状态"""
    with sync_playwright() as p:
        # 捕获控制台消息
        console_messages = []

        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        def handle_console(msg):
            console_messages.append({
                'type': msg.type,
                'text': msg.text,
                'location': msg.location
            })

        page.on('console', handle_console)

        print("🔍 调试控制台和React状态...")

        # 启用游客模式
        page.goto('http://localhost:5173/auth')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.locator('text="以游客身份进入"').click()
        time.sleep(1)

        # 清空控制台消息
        console_messages.clear()

        # 访问游戏页面
        page.goto('http://localhost:5173/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        time.sleep(3)

        print("\n📋 控制台消息:")
        for msg in console_messages:
            print(f"   [{msg['type']}] {msg['text']}")
            if 'error' in msg['type'].lower() or 'error' in msg['text'].lower():
                print(f"      位置: {msg['location']}")

        # 检查React状态
        print("\n📋 React状态检查:")
        react_status = page.evaluate("""() => {
            // 检查React DevTools
            const hasReact = !!(window.__REACT_DEVTOOLS_GLOBAL_HOOK__ && window.__REACT_DEVTOOLS_GLOBAL_HOOK__.renderers);
            const reactRoots = document.querySelectorAll('[data-reactroot], [data-reactid]');
            const root = document.getElementById('root');

            // 检查zustand store
            const storeKeys = Object.keys(window).filter(k => k.includes('store') || k.includes('Store') || k.includes('zustand'));
            const zustandStores = storeKeys.map(k => {
                try {
                    const obj = window[k];
                    if (obj && typeof obj === 'object') {
                        const keys = Object.keys(obj);
                        return { key: k, keys: keys.slice(0, 5) };
                    }
                } catch (e) {}
                return null;
            }).filter(Boolean);

            // 检查页面内容
            const bodyText = document.body.innerText;
            const hasGameText = bodyText.includes('对弈中') || bodyText.includes('双人对战') || bodyText.includes('黑方');

            return {
                hasReact,
                reactRoots: reactRoots.length,
                rootChildren: root ? root.children.length : 0,
                zustandStores,
                hasGameText,
                bodyLength: bodyText.length,
                bodyPreview: bodyText.substring(0, 200)
            }
        }""")

        print(f"   React存在: {react_status['hasReact']}")
        print(f"   React根元素数量: {react_status['reactRoots']}")
        print(f"   #root子元素数量: {react_status['rootChildren']}")
        print(f"   Zustand stores: {react_status['zustandStores']}")
        print(f"   有游戏文本: {react_status['hasGameText']}")
        print(f"   页面文本长度: {react_status['bodyLength']}")
        print(f"   页面文本预览: {react_status['bodyPreview']}")

        # 检查GameBoard组件是否渲染
        print("\n📋 GameBoard组件检查:")
        gameboard_status = page.evaluate("""() => {
            const board = document.querySelector('.texture-wood');
            if (!board) return { exists: false };

            // 检查内部结构
            const grids = board.querySelectorAll('div[class*="grid"]');
            const clickableGrid = Array.from(grids).find(g => {
                const style = g.getAttribute('style') || '';
                return style.includes('z-10') && !style.includes('pointer-events-none');
            });

            // 检查是否有任何带颜色的元素
            const colored = board.querySelectorAll('[class*="black"], [class*="white"], [class*="game-piece"]');
            const hasPieces = colored.length > 0;

            // 检查grid单元格
            const cells = clickableGrid ? clickableGrid.querySelectorAll('div') : [];

            return {
                exists: true,
                grids: grids.length,
                clickableGrid: !!clickableGrid,
                cells: cells.length,
                hasPieces,
                coloredCount: colored.length,
                htmlLength: board.outerHTML.length
            }
        }""")

        print(f"   GameBoard存在: {gameboard_status['exists']}")
        print(f"   Grid数量: {gameboard_status['grids']}")
        print(f"   可点击Grid: {gameboard_status['clickableGrid']}")
        print(f"   单元格数量: {gameboard_status['cells']}")
        print(f"   有棋子: {gameboard_status['hasPieces']}")
        print(f"   彩色元素数量: {gameboard_status['coloredCount']}")
        print(f"   HTML长度: {gameboard_status['htmlLength']}")

        # 现在点击并观察变化
        print("\n📋 点击测试并观察变化:")
        console_messages.clear()  # 清空之前的控制台消息

        # 点击中心
        click_result = page.evaluate("""() => {
            const grids = document.querySelectorAll('div[style*="grid-template-columns"]');
            const clickableGrid = Array.from(grids).find(g => {
                const style = g.getAttribute('style') || '';
                return style.includes('z-10');
            });
            if (!clickableGrid) return { success: false, reason: 'no clickable grid' };

            const cells = clickableGrid.querySelectorAll('div[style*="cursor-pointer"]');
            if (cells.length < 113) return { success: false, reason: 'not enough cells', count: cells.length };

            const cell = cells[112];
            cell.click();
            return { success: true, clicked: true };
        }""")

        print(f"   点击结果: {click_result}")
        time.sleep(1)

        # 检查点击后的状态
        after_click = page.evaluate("""() => {
            // 检查store中的board状态
            const bodyText = document.body.innerText;
            const hasBlack = bodyText.includes('黑方') || bodyText.includes('黑棋');
            const hasWhite = bodyText.includes('白方') || bodyText.includes('白棋');

            // 检查棋子元素
            const pieces = document.querySelectorAll('[class*="game-piece"]');
            const blackPieces = document.querySelectorAll('.game-piece-black');
            const whitePieces = document.querySelectorAll('.game-piece-white');

            // 检查是否有任何变化
            const board = document.querySelector('.texture-wood');
            const boardHTML = board ? board.outerHTML.substring(0, 500) : '';

            return {
                hasBlackText: hasBlack,
                hasWhiteText: hasWhite,
                pieceCount: pieces.length,
                blackCount: blackPieces.length,
                whiteCount: whitePieces.length,
                boardPreview: boardHTML
            }
        }""")

        print(f"   点击后状态:")
        print(f"     有黑方文本: {after_click['hasBlackText']}")
        print(f"     有白方文本: {after_click['hasWhiteText']}")
        print(f"     棋子总数: {after_click['pieceCount']}")
        print(f"     黑棋数量: {after_click['blackCount']}")
        print(f"     白棋数量: {after_click['whiteCount']}")
        print(f"     棋盘HTML预览: {after_click['boardPreview']}")

        # 检查点击后的控制台消息
        print("\n📋 点击后的控制台消息:")
        for msg in console_messages:
            print(f"   [{msg['type']}] {msg['text']}")

        # 截图
        page.screenshot(path='/tmp/debug_console.png')
        print(f"\n📸 截图: /tmp/debug_console.png")

        browser.close()

if __name__ == "__main__":
    debug_console()
