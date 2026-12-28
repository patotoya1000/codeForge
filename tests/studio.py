# Start `python -m http.server 8000` in the project folder, then: python tests/studio.py
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1366, 'height': 768}); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://localhost:8000/#lesson-f-line'); page.wait_for_selector('canvas')
    sol = page.evaluate("async () => (await (await fetch('data/factory.json')).json()).lessons.find(l => l.id === 'f-line').solutionCode")
    page.locator('#drawer').is_visible() or page.click('#tools'); page.fill('textarea', sol); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")'); page.wait_for_function("!document.querySelector('#play').disabled"); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")')
    seen = []
    while page.is_enabled('#fwd'):
        page.click('#fwd'); seen.append(page.inner_text('#caption'))
    print([c for c in seen if 'accepted' in c or 'rejected' in c or 'became' in c])
    page.wait_for_timeout(400); page.screenshot(path='/tmp/studio.png')
    print(page.text_content('#text'), '|', page.text_content('#output'))
    page.locator('#drawer').is_visible() or page.click('#tools'); page.fill('textarea', 'const batch = [{name:"Apple"}];\nbatch.map(f => f.x.y);'); print('stale:', page.inner_text('#caption'))
    page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")'); page.wait_for_function("!document.querySelector('#play').disabled"); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")')
    while page.is_enabled('#fwd'): page.click('#fwd')
    print('error:', page.inner_text('#caption'))
    page.click('#reset'); print('reset:', page.inner_text('#caption'))
    page.set_viewport_size({'width': 390, 'height': 800})
    print('phone code hidden:', not page.is_visible('textarea'), 'errors:', errors); b.close()
