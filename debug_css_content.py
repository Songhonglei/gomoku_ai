from playwright.sync_api import sync_playwright
import time

def debug_css_content():
    """检查浏览器实际收到的CSS内容"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # 捕获所有CSS内容
        css_contents = []

        def handle_response(res):
            if 'css' in res.headers.get('content-type', '') or res.url.endswith('.css'):
                css_contents.append({
                    'url': res.url,
                    'content_type': res.headers.get('content-type', ''),
                    'body': res.text()[:500] if res.ok() else 'FAILED'
                })

        page.on('response', handle_response)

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

        print("🔍 CSS响应内容:")

        for css in css_contents:
            print(f"\nURL: {css['url']}")
            print(f"Content-Type: {css['content_type']}")
            print(f"Body preview: {css['body']}")

        # 检查内联样式表的实际内容
        print("\n📋 内联样式表内容:")
        inline_css = page.evaluate("""() => {
            const sheets = Array.from(document.styleSheets);
            const result = [];

            for (const sheet of sheets) {
                if (!sheet.href) { // 内联样式表
                    try {
                        const rules = Array.from(sheet.cssRules).map(r => r.cssText);
                        result.push({
                            ruleCount: rules.length,
                            sampleRules: rules.slice(0, 3)
                        });
                    } catch (e) {
                        result.push({ error: e.message });
                    }
                }
            }
            return result;
        }""")

        for i, css in enumerate(inline_css):
            print(f"\n内联样式表 {i+1}:")
            if 'error' in css:
                print(f"   Error: {css['error']}")
            else:
                print(f"   Rules: {css['ruleCount']}")
                print(f"   Sample: {css['sampleRules']}")

        # 检查是否有game-piece规则
        print("\n📋 检查game-piece规则是否存在:")
        has_piece_rules = page.evaluate("""() => {
            const sheets = Array.from(document.styleSheets);
            for (const sheet of sheets) {
                if (!sheet.href) {
                    try {
                        for (const rule of sheet.cssRules) {
                            if (rule.selectorText && rule.selectorText.includes('game-piece')) {
                                return true;
                            }
                        }
                    } catch (e) {}
                }
            }
            return False;
        }""")

        print(f"   有game-piece规则: {has_piece_rules}")

        # 检查Tailwind是否生成了这些类
        print("\n📋 检查Tailwind生成的类:")
        tailwind_check = page.evaluate("""() => {
            // 检查一些Tailwind类是否存在于CSS中
            const sheets = Array.from(document.styleSheets);
            const classes = ['rounded-full', 'w-16', 'h-16', 'cursor-pointer', 'shadow-lg'];
            const foundClasses = {};

            for (const sheet of sheets) {
                if (!sheet.href) {
                    try {
                        for (const rule of sheet.cssRules) {
                            if (rule.selectorText) {
                                for (const cls of classes) {
                                    if (rule.selectorText.includes(cls)) {
                                        foundClasses[cls] = true;
                                    }
                                }
                            }
                        }
                    } catch (e) {}
                }
            }
            return foundClasses;
        }""")

        print(f"   Tailwind类存在: {tailwind_check}")

        browser.close()

if __name__ == "__main__":
    debug_css_content()
