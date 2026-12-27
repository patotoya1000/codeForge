# Start `python -m http.server 8000` in the project folder, then: python tests/layout.py
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); errors = []
    for w, h in [(1366, 768), (390, 800)]:
        page = b.new_page(viewport={'width': w, 'height': h}); page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://localhost:8000/#lesson-f-filter'); page.wait_for_selector('.bolt')
        box = lambda s: page.locator(s).bounding_box()
        page.click('#full'); page.click('#play'); page.wait_for_timeout(2500)
        c, s = box('.code'), box('.plant')
        print(w, 'code', {k: round(v) for k, v in c.items()}, 'stage', {k: round(v) for k, v in s.items()}, 'bolt text shown:', page.is_visible('.bolt .say'))
        page.screenshot(path=f'/tmp/full{w}.png')
        page.keyboard.press('Escape'); print('exited:', page.is_visible('header'))
        page.click('#tools'); page.click('#menu'); print('menu open:', page.is_visible('#navdrawer'), 'tools closed:', not page.is_visible('#drawer'))
        page.keyboard.press('Escape'); print('focus back:', page.evaluate('document.activeElement.id'))
        page.click('#menu'); page.click('#navdrawer a[href="#coverage"]'); page.wait_for_timeout(500); print('after link open:', page.is_visible('#navdrawer'))
    print('errors:', errors); b.close()
