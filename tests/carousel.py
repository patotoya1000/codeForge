# Start `python -m http.server 8000` in the project folder, then: python tests/carousel.py
from playwright.sync_api import sync_playwright
BASE = 'let total = 0;\nfor (let i = 1; i %s 4; i++) {\n  total = total + i;\n}\nconsole.log(total);'
CASES = {'full': (BASE % '<=', ['Passes: 4', 'total = 10', 'was false']), 'short': (BASE % '<', ['Passes: 3', 'total = 6']),
         'no loop': ('console.log(10);', ['not run yet'])}
with sync_playwright() as p:
    b = p.chromium.launch(); errors = []; bad = []
    for name, (code, want) in CASES.items():
        page = b.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://localhost:8000/#lesson-loops'); page.wait_for_selector('.parts button', state='attached')
        if page.locator('.parts button').count() != 5: bad.append('parts')
        page.fill('#editor textarea', code); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")'); page.wait_for_selector('#verdict:not(:empty)')
        page.click('#tools')
        while page.is_enabled('#fwd'): page.click('#fwd')
        text = page.text_content('#text')
        bad += [(name, w) for w in want if w not in text]
        page.click('#tools')
        if name == 'full':
            page.locator('canvas').screenshot(path='/tmp/loop_end.png')
            page.click('#tools')
            for _ in range(3): page.click('#back')
            page.click('#tools'); page.locator('canvas').screenshot(path='/tmp/loop_mid.png')
        page.close()
    print('bad:', bad, 'errors:', errors); b.close()
