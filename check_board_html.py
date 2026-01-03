from playwright.sync_api import sync_playwright
import time

def check_board_html():
    """检查GameBoard的完整HTML"""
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

        print("📋 GameBoard详细结构:")

        # 获取GameBoard的完整HTML
        html = page.evaluate("""() => {
            const board = document.querySelector('.texture-wood');
            if (!board) return null;
            return board.outerHTML;
        }""")

        if html:
            # 分析HTML结构
            print(f"   HTML总长度: {len(html)}")

            # 统计各种元素
            div_count = html.count('<div')
            print(f"   div元素数量: {div_count}")

            # 检查是否有game-piece相关
            has_game_piece = 'game-piece' in html
            print(f"   包含game-piece: {has_game_piece}")

            # 检查是否有颜色类
            has_black = 'game-piece-black' in html
            has_white = 'game-piece-white' in html
            print(f"   包含game-piece-black: {has_black}")
            print(f"   包含game-piece-white: {has_white}")

            # 检查是否有background样式
            has_bg = 'background:' in html or 'background-image:' in html
            print(f"   包含background样式: {has_bg}")

            # 检查是否有radial-gradient
            has_radial = 'radial-gradient' in html
            print(f"   包含radial-gradient: {has_radial}")

            # 检查是否有cursor-pointer
            has_cursor = 'cursor-pointer' in html
            print(f"   包含cursor-pointer: {has_cursor}")

            # 提取部分HTML查看结构
            print(f"\n   HTML片段（前2000字符）:")
            print(html[:2000])

            # 检查是否有motion.div（framer-motion）
            has_motion = 'motion' in html
            print(f"\n   包含motion: {has_motion}")

            # 检查是否有AnimatePresence
            has_animate = 'AnimatePresence' in html
            print(f"   包含AnimatePresence: {has_animate}")

        else:
            print("   ❌ 未找到GameBoard")

        # 检查所有div的class
        print("\n📋 所有div的class（前20个）:")
        divs_info = page.evaluate("""() => {
            const divs = document.querySelectorAll('div');
            return Array.from(divs).slice(0, 20).map(d => ({
                class: d.className,
                hasChildren: d.children.length,
                text: d.innerText.substring(0, 30)
            }));
        }""")
        for i, info in enumerate(divs_info):
            if info['class']:
                print(f"   {i+1}. {info['class'][:80]} (children: {info['hasChildren']})")

        # 检查是否有任何包含颜色的元素
        print("\n📋 检查颜色相关元素:")
        color_elements = page.evaluate("""() => {
            const elements = document.querySelectorAll('[class*="black"], [class*="white"], [class*="cyber"], [class*="kawaii"]');
            return Array.from(elements).slice(0, 10).map(el => ({
                class: el.className,
                tag: el.tagName
            }));
        }""")
        for info in color_elements:
            print(f"   {info['tag']}: {info['class'][:80]}")

        # 截图
        page.screenshot(path='/tmp/check_board.png')
        print(f"\n📸 截图: /tmp/check_board.png")

        browser.close()

if __name__ == "__main__":
    check_board_html()
