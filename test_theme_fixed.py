from playwright.sync_api import sync_playwright
import time

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()

    print("🚀 Loading Settings page...")
    page.goto('http://localhost:5173/settings')
    page.wait_for_load_state('networkidle')
    time.sleep(2)

    # 检查页面内容
    content = page.content()
    print(f"Page content length: {len(content)}")

    # 查找主题按钮
    buttons = page.locator('button').all()
    print(f"\nFound {len(buttons)} buttons:")
    for btn in buttons:
        text = btn.inner_text().strip()
        if text:
            print(f"  - {text}")

    # 尝试点击赛博朋克主题
    print("\n🔍 Trying to select cyberpunk theme...")
    try:
        # 查找包含"赛博"的按钮
        cyber_btn = page.locator('button:has-text("赛博")').first
        if cyber_btn.is_visible():
            print("Found cyberpunk button, clicking...")
            cyber_btn.click()
            time.sleep(1)

            # 检查主题类名
            theme_class = page.evaluate("() => document.documentElement.className")
            print(f"Theme after click: {theme_class}")

            # 去游戏页面
            page.goto('http://localhost:5173/game?mode=pvp')
            page.wait_for_load_state('networkidle')
            time.sleep(1)

            # 检查游戏页面的theme类
            game_theme = page.evaluate("() => document.documentElement.className")
            print(f"Game page theme: {game_theme}")

            # 截图
            page.screenshot(path='/tmp/game_cyberpunk.png')
            print("📸 Screenshot saved to /tmp/game_cyberpunk.png")

            # 检查棋子元素
            pieces = page.locator('.game-piece-black, .game-piece-white').all()
            print(f"Found {len(pieces)} piece elements")

            # 查看第一个棋子的class
            if pieces:
                first_piece = pieces[0]
                cls = first_piece.get_attribute('class')
                print(f"First piece classes: {cls}")

            # 检查是否有theme-cyberpunk
            if 'theme-cyberpunk' in game_theme:
                print("✅ Cyberpunk theme IS applied!")
            else:
                print("❌ Cyberpunk theme NOT applied")

        else:
            print("❌ Cyberpunk button not found")

    except Exception as e:
        print(f"Error: {e}")

    # 测试Lobby页面
    print("\n🔍 Testing Lobby page layout...")
    page.goto('http://localhost:5173/lobby')
    page.wait_for_load_state('networkidle')
    time.sleep(1)

    lobby_html = page.content()

    # 检查是否有正确的grid类
    if 'grid-cols-1 lg:grid-cols-2' in lobby_html:
        print("✅ Lobby has correct grid layout class")
    else:
        print("❌ Lobby grid class not found")

    # 检查ScrollContainer
    scroll_containers = page.locator('div[class*="scroll-container"]').all()
    print(f"Found {len(scroll_containers)} scroll-container elements")

    # 查找所有div查看实际的class
    all_divs = page.locator('div').all()
    grid_divs = [d for d in all_divs if 'grid' in (d.get_attribute('class') or '')]
    print(f"Divs with 'grid' in class: {len(grid_divs)}")
    for div in grid_divs[:5]:
        cls = div.get_attribute('class')
        if cls and 'grid' in cls:
            print(f"  Grid div: {cls[:80]}...")

    # 截图Lobby
    page.screenshot(path='/tmp/lobby_test.png')
    print("📸 Lobby screenshot saved")

    browser.close()
    print("\n✅ Test completed!")
