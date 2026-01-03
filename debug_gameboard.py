from playwright.sync_api import sync_playwright
import time

def debug_gameboard():
    """调试GameBoard的DOM结构"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🔍 调试GameBoard...")

        # 启用游客模式并设置主题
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

        # 1. 检查GameBoard的HTML结构
        print("\n📋 GameBoard HTML结构:")
        game_board_html = page.evaluate("""() => {
            const board = document.querySelector('.texture-wood');
            if (!board) return 'Not found';
            return board.outerHTML.substring(0, 2000);
        }""")
        print(f"   {game_board_html}")

        # 2. 检查所有div的class
        print("\n📋 所有div的class:")
        divs_info = page.evaluate("""() => {
            const divs = document.querySelectorAll('div');
            return Array.from(divs).slice(0, 30).map(d => ({
                tag: d.tagName,
                class: d.className,
                text: d.innerText.substring(0, 50)
            }));
        }""")
        for i, info in enumerate(divs_info):
            if info['class']:
                print(f"   {i+1}. {info['class'][:80]}")

        # 3. 检查GameBoard组件的完整结构
        print("\n📋 GameBoard组件结构:")
        board_structure = page.evaluate("""() => {
            // 查找包含grid的容器
            const containers = document.querySelectorAll('div[class*="grid"]');
            return Array.from(containers).map(c => ({
                class: c.className,
                children: c.children.length,
                style: c.getAttribute('style') || ''
            }));
        }""")
        for i, c in enumerate(board_structure):
            print(f"   Grid {i+1}: {c['class'][:100]} (children: {c['children']})")

        # 4. 检查是否有GamePiece组件
        print("\n📋 检查GamePiece:")
        game_piece_check = page.evaluate("""() => {
            const pieces = document.querySelectorAll('[class*="game-piece"]');
            return {
                count: pieces.length,
                classes: Array.from(pieces).map(p => p.className)
            }
        }""")
        print(f"   GamePiece数量: {game_piece_check['count']}")
        if game_piece_check['classes']:
            for cls in game_piece_check['classes']:
                print(f"     {cls}")

        # 5. 检查是否有cursor-pointer元素
        print("\n📋 检查可点击元素:")
        cursor_check = page.evaluate("""() => {
            const elements = document.querySelectorAll('[style*="cursor-pointer"], [class*="cursor-pointer"]');
            return elements.length;
        }""")
        print(f"   cursor-pointer元素: {cursor_check}")

        # 6. 检查整个页面的结构
        print("\n📋 页面主要区域:")
        main_structure = page.evaluate("""() => {
            const main = document.querySelector('main') || document.querySelector('.container');
            if (!main) return 'No main/container found';
            return main.innerHTML.substring(0, 1000);
        }""")
        print(f"   {main_structure}")

        # 截图
        page.screenshot(path='/tmp/debug_gameboard.png')
        print(f"\n📸 截图: /tmp/debug_gameboard.png")

        browser.close()

if __name__ == "__main__":
    debug_gameboard()
