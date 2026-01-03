from playwright.sync_api import sync_playwright
import time

def debug_css_load():
    """检查CSS是否正确加载"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # 捕获网络请求
        failed_requests = []
        def handle_request_failed(req):
            if req.resource_type in ['stylesheet', 'script']:
                failed_requests.append({
                    'url': req.url,
                    'type': req.resource_type,
                    'failure': req.failure
                })

        page.on('requestfailed', handle_request_failed)

        # 启用游客模式并设置赛博朋克主题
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

        page.goto('http://localhost:5173/game?mode=pvp')
        page.wait_for_load_state('networkidle')
        time.sleep(3)

        print("🔍 CSS加载检查...")

        # 检查失败的请求
        print(f"\n📋 失败的请求: {len(failed_requests)}")
        for req in failed_requests:
            print(f"   {req['type']}: {req['url']}")
            print(f"   失败原因: {req['failure']}")

        # 检查所有样式表
        print("\n📋 页面上的样式表:")
        css_info = page.evaluate("""() => {
            const sheets = Array.from(document.styleSheets);
            return sheets.map(sheet => {
                try {
                    return {
                        href: sheet.href,
                        rules: sheet.cssRules ? sheet.cssRules.length : 0,
                        ownerNode: sheet.ownerNode ? sheet.ownerNode.tagName : 'none'
                    };
                } catch (e) {
                    return {
                        href: sheet.href,
                        error: e.message
                    };
                }
            });
        }""")

        for sheet in css_info:
            if 'error' in sheet:
                print(f"   {sheet['href']}: ERROR - {sheet['error']}")
            else:
                print(f"   {sheet['href']}: {sheet['rules']} rules")

        # 检查是否有index.css
        print("\n📋 检查index.css内容:")
        index_css_content = page.evaluate("""() => {
            const sheets = Array.from(document.styleSheets);
            for (const sheet of sheets) {
                if (sheet.href && sheet.href.includes('index.css')) {
                    try {
                        const rules = Array.from(sheet.cssRules).map(r => r.cssText);
                        return {
                            found: true,
                            ruleCount: rules.length,
                            sampleRules: rules.slice(0, 5)
                        };
                    } catch (e) {
                        return { found: true, error: e.message };
                    }
                }
            }
            return { found: false };
        }""")

        print(f"   Index.css找到: {index_css_content['found']}")
        if index_css_content['found']:
            if 'error' in index_css_content:
                print(f"   错误: {index_css_content['error']}")
            else:
                print(f"   规则数量: {index_css_content['ruleCount']}")
                print(f"   前5条规则:")
                for rule in index_css_content['sampleRules']:
                    print(f"     {rule[:100]}")

        # 检查theme-cyberpunk类是否存在于CSS中
        print("\n📋 检查theme-cyberpunk相关CSS:")
        cyberpunk_css = page.evaluate("""() => {
            const sheets = Array.from(document.styleSheets);
            const rules = [];
            for (const sheet of sheets) {
                try {
                    for (const rule of sheet.cssRules) {
                        if (rule.selectorText && rule.selectorText.includes('theme-cyberpunk')) {
                            rules.push({
                                selector: rule.selectorText,
                                css: rule.cssText.substring(0, 150)
                            });
                        }
                    }
                } catch (e) {}
            }
 return rules;
        }""")

        print(f"   找到 {len(cyberpunk_css)} 条theme-cyberpunk规则:")
        for rule in cyberpunk_css[:5]:
            print(f"     {rule['selector']}: {rule['css']}...")

        # 检查game-piece相关CSS
        print("\n📋 检查game-piece相关CSS:")
        piece_css = page.evaluate("""() => {
            const sheets = Array.from(document.styleSheets);
            const rules = [];
            for (const sheet of sheets) {
                try {
                    for (const rule of sheet.cssRules) {
                        if (rule.selectorText && (
                            rule.selectorText.includes('.game-piece') ||
                            rule.selectorText.includes('game-piece')
                        )) {
                            rules.push({
                                selector: rule.selectorText,
                                css: rule.cssText.substring(0, 150)
                            });
                        }
                    }
                } catch (e) {}
            }
            return rules;
        }""")

        print(f"   找到 {len(piece_css)} 条game-piece规则:")
        for rule in piece_css[:10]:
            print(f"     {rule['selector']}: {rule['css']}...")

        # 检查当前应用的样式
        print("\n📋 检查实际应用的样式:")
        applied_styles = page.evaluate("""() => {
            const pieces = document.querySelectorAll('[class*="game-piece"]');
            if (pieces.length === 0) return { noPieces: true };

            const piece = pieces[0];
            const styles = getComputedStyle(piece);

            // 检查所有可能的背景相关属性
            return {
                hasPieces: pieces.length,
                background: styles.background,
                backgroundColor: styles.backgroundColor,
                backgroundImage: styles.backgroundImage,
                boxShadow: styles.boxShadow,
                border: styles.border,
                // 检查是否从CSS变量继承
                fromVars: {
                    bg: getComputedStyle(document.documentElement).getPropertyValue('--test-var') || 'none'
                }
            };
        }""")

        print(f"   棋子数量: {applied_styles.get('hasPieces', 0)}")
        if not applied_styles.get('noPieces'):
            print(f"   Background: {applied_styles['background']}")
            print(f"   BackgroundColor: {applied_styles['backgroundColor']}")
            print(f"   BackgroundImage: {applied_styles['backgroundImage']}")
            print(f"   BoxShadow: {applied_styles['boxShadow']}")
            print(f"   Border: {applied_styles['border']}")

        # 检查body的class
        print("\n📋 检查body和html的class:")
        body_class = page.evaluate("() => document.body.className")
        html_class = page.evaluate("() => document.documentElement.className")
        print(f"   body class: {body_class}")
        print(f"   html class: {html_class}")

        # 截图
        page.screenshot(path='/tmp/debug_css_load.png')
        print(f"\n📸 截图: /tmp/debug_css_load.png")

        browser.close()

if __name__ == "__main__":
    debug_css_load()
