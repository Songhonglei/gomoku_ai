from playwright.sync_api import sync_playwright
import time

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()

    print("🚀 Loading page...")
    page.goto('http://localhost:5173')
    page.wait_for_load_state('networkidle')
    time.sleep(2)

    # 截图初始状态
    page.screenshot(path='/tmp/initial_state.png')
    print("📸 Initial state saved")

    # 检查当前主题
    current_theme = page.evaluate("() => document.documentElement.className")
    print(f"Current theme classes: {current_theme}")

    # 检查Settings页面是否存在
    print("\n🔍 Checking Settings page...")
    page.goto('http://localhost:5173/settings')
    page.wait_for_load_state('networkidle')
    time.sleep(1)

    # 查找主题选择按钮
    theme_buttons = page.locator('button').filter(has_text='赛博朋克').or_(page.locator('button').filter(has_text='可爱少女')).all()
    print(f"Found {len(theme_buttons)} theme buttons")

    # 查找所有可能的主题按钮
    all_buttons = page.locator('button').all()
    for btn in all_buttons:
        text = btn.inner_text()
        if '赛博' in text or '可爱' in text or '少女' in text or '朋克' in text:
            print(f"Theme button: {text}")

    # 检查Settings页面的HTML结构
    settings_html = page.content()
    if 'cyberpunk' in settings_html.lower() or 'kawaii' in settings_html.lower():
        print("✅ Found theme keywords in Settings page")
    else:
        print("❌ Theme keywords NOT found in Settings page")

    # 截图Settings页面
    page.screenshot(path='/tmp/settings_page.png')
    print("📸 Settings page saved")

    # 检查Lobby页面布局
    print("\n🔍 Checking Lobby page...")
    page.goto('http://localhost:5173/lobby')
    page.wait_for_load_state('networkidle')
    time.sleep(1)

    # 检查网格布局
    lobby_html = page.content()
    if 'grid-cols-1 lg:grid-cols-2' in lobby_html:
        print("✅ Lobby has correct grid layout")
    else:
        print("❌ Lobby grid layout not found")
        print("Checking for grid classes...")
        # 查找所有包含grid的class
        grid_elements = page.locator('[class*="grid"]').all()
        for el in grid_elements:
            cls = el.get_attribute('class')
            if 'grid' in cls:
                print(f"  Grid element: {cls}")

    # 检查是否有两列
    scroll_containers = page.locator('div[class*="ScrollContainer"]').all()
    print(f"Found {len(scroll_containers)} ScrollContainer elements")

    # 截图Lobby页面
    page.screenshot(path='/tmp/lobby_page.png')
    print("📸 Lobby page saved")

    # 尝试切换到赛博朋克主题并检查棋子样式
    print("\n🔍 Testing theme switching...")
    page.goto('http://localhost:5173/settings')
    page.wait_for_load_state('networkidle')
    time.sleep(1)

    # 查找并点击赛博朋克按钮
    try:
        cyber_btn = page.locator('button:has-text("赛博朋克")').first
        if cyber_btn.is_visible():
            print("Found cyberpunk button, clicking...")
            cyber_btn.click()
            time.sleep(1)

            # 检查主题是否应用
            new_theme = page.evaluate("() => document.documentElement.className")
            print(f"After clicking cyberpunk: {new_theme}")

            # 去游戏页面看棋子
            page.goto('http://localhost:5173/game?mode=pvp')
            page.wait_for_load_state('networkidle')
            time.sleep(1)

            # 截图游戏页面
            page.screenshot(path='/tmp/game_cyberpunk.png')
            print("📸 Game page with cyberpunk theme saved")

            # 检查棋子元素
            pieces = page.locator('.game-piece-black, .game-piece-white').all()
            print(f"Found {len(pieces)} pieces")

            # 检查是否有cyberpunk类
            game_html = page.content()
            if 'theme-cyberpunk' in game_html:
                print("✅ theme-cyberpunk class found in game page")
            else:
                print("❌ theme-cyberpunk class NOT found")

    except Exception as e:
        print(f"Error clicking cyberpunk button: {e}")

    browser.close()
    print("\n✅ Test completed!")
