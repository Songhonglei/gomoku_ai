from playwright.sync_api import sync_playwright
import time

def debug_css_simple():
    """简单检查CSS内容"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # 启用游客模式
        page.goto('http://localhost:5174/auth')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.locator('text="以游客身份进入"').click()
        time.sleep(1)

        # 访问游戏页面
        page.goto('http://localhost:5174/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        time.sleep(3)

        print("🔍 CSS内容检查:")

        # 检查内联样式表内容
        css_info = page.evaluate("""() => {
            const sheets = Array.from(document.styleSheets);
            const result = [];

            for (const sheet of sheets) {
                if (!sheet.href) {
                    try {
                        const rules = Array.from(sheet.cssRules);
                        const pieceRules = rules.filter(r =>
                            r.selectorText && r.selectorText.includes('game-piece')
                        );
                        const cyberRules = rules.filter(r =>
                            r.selectorText && r.selectorText.includes('cyberpunk')
                        );
                        result.push({
                            totalRules: rules.length,
                            pieceRules: pieceRules.length,
                            cyberRules: cyberRules.length,
                            pieceSample: pieceRules.slice(0, 3).map(r => r.cssText),
                            cyberSample: cyberRules.slice(0, 3).map(r => r.cssText)
                        });
                    } catch (e) {
                        result.push({ error: e.message });
                    }
                }
            }
            return result;
        }""")

        for i, info in enumerate(css_info):
            if 'error' in info:
                print(f"   内联样式表 {i+1}: ERROR - {info['error']}")
            else:
                print(f"   内联样式表 {i+1}:")
                print(f"     总规则数: {info['totalRules']}")
                print(f"     game-piece规则: {info['pieceRules']}")
                print(f"     cyberpunk规则: {info['cyberRules']}")
                if info['pieceSample']:
                    print(f"     game-piece样例: {info['pieceSample']}")
                if info['cyberSample']:
                    print(f"     cyberpunk样例: {info['cyberSample']}")

        # 检查是否有Tailwind生成的类
        print("\n📋 检查Tailwind类:")
        tailwind_check = page.evaluate("""() => {
            const sheets = Array.from(document.styleSheets);
            const classes = ['rounded-full', 'w-16', 'h-16', 'cursor-pointer'];
            const found = [];

            for (const sheet of sheets) {
                if (!sheet.href) {
                    try {
                        for (const rule of sheet.cssRules) {
                            if (rule.selectorText) {
                                for (const cls of classes) {
                                    if (rule.selectorText.includes(cls)) {
                                        found.push({ class: cls, selector: rule.selectorText });
                                    }
                                }
                            }
                        }
                    } catch (e) {}
                }
            }
            return found;
        }""")

        for item in tailwind_check:
            print(f"   {item['class']}: {item['selector']}")

        browser.close()

if __name__ == "__main__":
    debug_css_simple()
