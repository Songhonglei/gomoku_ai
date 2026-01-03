from playwright.sync_api import sync_playwright
import time

def debug_react():
    """调试React组件渲染"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🔍 调试React组件渲染...")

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

        print("\n📋 检查React渲染状态...")

        # 1. 检查页面是否完全加载
        ready_state = page.evaluate("() => document.readyState")
        print(f"   页面就绪状态: {ready_state}")

        # 2. 检查是否有React错误
        react_errors = page.evaluate("""() => {
            const errors = [];
            // 检查常见的React错误容器
            const errorElements = document.querySelectorAll('[data-reactroot], [id*="error"], [class*="error"]');
            errorElements.forEach(el => {
                errors.push(el.innerText.substring(0, 100));
            });
            return errors;
        }""")
        print(f"   React错误: {react_errors}")

        # 3. 检查GameBoard的完整DOM结构
        gameboard_html = page.evaluate("""() => {
            const board = document.querySelector('.texture-wood');
            if (!board) return 'NOT_FOUND';
            // 获取完整HTML
            return board.outerHTML;
        }""")

        if gameboard_html != 'NOT_FOUND':
            print(f"   GameBoard HTML长度: {len(gameboard_html)}")
            print(f"   GameBoard包含的div数量: {gameboard_html.count('<div')}")

            # 检查是否有grid结构
            has_grid = 'grid-template-columns' in gameboard_html
            print(f"   有grid结构: {has_grid}")

            # 检查是否有cursor-pointer
            has_cursor = 'cursor-pointer' in gameboard_html
            print(f"   有cursor-pointer: {has_cursor}")
        else:
            print("   ❌ GameBoard未找到")

        # 4. 检查整个页面的React根元素
        root_check = page.evaluate("""() => {
            const root = document.querySelector('#root');
            if (!root) return 'No #root';
            return {
                hasChildren: root.children.length > 0,
                firstChildClass: root.children[0]?.className || 'none'
            }
        }""")
        print(f"   React根元素: {root_check}")

        # 5. 检查是否有任何渲染的内容
        rendered_content = page.evaluate("""() => {
            const main = document.querySelector('main');
            if (main) return main.innerText.substring(0, 200);

            const container = document.querySelector('.container');
            if (container) return container.innerText.substring(0, 200);

            return document.body.innerText.substring(0, 200);
        }""")
        print(f"   渲染内容: {rendered_content}")

        # 6. 检查所有包含"棋"字的元素（中文）
        chess_elements = page.evaluate("""() => {
            const elements = Array.from(document.querySelectorAll('*')).filter(el =>
                el.innerText && el.innerText.includes('棋')
            );
            return elements.slice(0, 5).map(el => ({
                tag: el.tagName,
                text: el.innerText.substring(0, 50)
            }));
        }""")
        print(f"   包含'棋'的元素: {chess_elements}")

        # 7. 检查是否有任何error消息
        error_messages = page.evaluate("""() => {
            const errors = [];
            // 检查控制台错误（通过页面内容）
            const bodyText = document.body.innerText;
            if (bodyText.includes('error') || bodyText.includes('Error') || bodyText.includes('错误')) {
                errors.push('Found error text in body');
            }
            // 检查特定的错误容器
            const errorDivs = document.querySelectorAll('div[class*="error"], div[id*="error"]');
            errorDivs.forEach(div => {
                errors.push(div.innerText.substring(0, 100));
            });
            return errors;
        }""")
        print(f"   错误信息: {error_messages}")

        # 8. 检查vite/hmr状态
        vite_status = page.evaluate("""() => {
            const scripts = Array.from(document.querySelectorAll('script'));
            const vite = scripts.filter(s => s.src.includes('vite') || s.src.includes('@vite'));
            return {
                viteScripts: vite.length,
                hasHMR: document.querySelector('[data-vite-dev-client]') !== null
            }
        }""")
        print(f"   Vite状态: {vite_status}")

        # 截图
        page.screenshot(path='/tmp/debug_react.png')
        print(f"\n📸 截图: /tmp/debug_react.png")

        browser.close()

if __name__ == "__main__":
    debug_react()
