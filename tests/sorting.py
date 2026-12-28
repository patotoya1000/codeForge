# Start `python -m http.server 8000` in the project folder, then: python tests/sorting.py
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1366, 'height': 768}); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    for lesson, swap in [('f-conditions', None), ('f-conditions', ('!batch[i]', 'batch[i]')), ('f-filter', None)]:
        page.goto('about:blank'); page.goto('http://localhost:8000/#lesson-' + lesson); page.wait_for_selector('canvas')
        code = page.evaluate("async id => (await (await fetch('data/factory.json')).json()).lessons.find(l => l.id === id).solutionCode", lesson)
        if swap: code = code.replace(*swap).replace('push(batch[i])', 'push(batch[i].name)')
        page.fill('textarea', code); page.click('#tools'); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")')
        page.wait_for_function("!document.querySelector('#play').disabled"); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")')
        moves = []
        while page.is_enabled('#fwd'):
            page.click('#fwd'); c = page.inner_text('#caption')
            if 'box' in c: moves.append(c)
        page.wait_for_timeout(600)
        print(lesson, moves, '|', page.locator('#text li').all_text_contents())
    page.click('#tools'); page.screenshot(path='/tmp/sort.png'); print('drawer hidden:', not page.is_visible('#drawer'), 'errors:', errors); b.close()
