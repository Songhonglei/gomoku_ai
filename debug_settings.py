from playwright.sync_api import sync_playwright
import time

def debug_settings_page():
    """调试Settings页面的DOM结构"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("🔍 调试Settings页面...")

        # 打开Settings页面
        page.goto('http://localhost:5173/settings')
        page.wait_for_load_state('networkidle')
        time.sleep(2)

        # 1. 检查所有按钮
        print("\n📋 所有按钮:")
        buttons = page.locator('button').all()
        for i, btn in enumerate(buttons):
            text = btn.inner_text().strip()
            if text:
                print(f"   {i+1}. {text}")

        # 2. 检查包含主题相关文本的元素
        print("\n📋 包含主题关键词的元素:")
        theme_words = ['赛博', '朋克', '可爱', '少女', 'Cyberpunk', 'Kawaii', '古典', '简约', '自然', '主题']
        for word in theme_words:
            elements = page.locator(f'text="{word}"').all()
            if elements:
                for el in elements:
                    tag = el.evaluate('el => el.tagName')
                    text = el.inner_text().strip()[:50]
                    print(f"   {word}: <{tag}> {text}")

        # 3. 检查整个页面的HTML结构
        print("\n📋 页面HTML片段:")
        content = page.content()
        # 查找主题设置区域
        if '主题设置' in content:
            start = content.find('主题设置')
            snippet = content[start:start+2000]
            print(f"   主题设置区域:\n{snippet}")

        # 4. 检查localStorage
        theme_storage = page.evaluate("() => localStorage.getItem('gomoku_theme')")
        print(f"\n📋 localStorage中的主题: {theme_storage}")

        # 5. 检查document的class
        doc_class = page.evaluate("() => document.documentElement.className")
        print(f"📋 document.documentElement.className: {doc_class}")

        # 6. 尝试直接点击主题按钮
        print("\n📋 尝试点击主题按钮...")
        try:
            # 查找所有button，检查文本
            all_buttons = page.locator('button').all()
            for btn in all_buttons:
                text = btn.inner_text().strip()
                if '赛博' in text or 'Cyberpunk' in text:
                    print(f"   找到赛博按钮: {text}")
                    btn.click()
                    time.sleep(0.5)
                    new_class = page.evaluate("() => document.documentElement.className")
                    print(f"   点击后class: {new_class}")
                    break
        except Exception as e:
            print(f"   点击失败: {e}")

        # 7. 截图
        page.screenshot(path='/tmp/debug_settings.png')
        print("\n📸 截图已保存到 /tmp/debug_settings.png")

        browser.close()

if __name__ == "__main__":
    debug_settings_page()
