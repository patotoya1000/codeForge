# Start `python -m http.server 8000` in the project folder, then: python tests/switch.py
from playwright.sync_api import sync_playwright
BASE = 'const damaged = %s;\nconst ripe = true;\nif (ripe %s !damaged) {\n  console.log("accept");\n} else {\n  console.log("reject");\n}'
with sync_playwright() as p:
    b = p.chromium.launch(); errors = []; bad = []
    for name, damaged, op, side, word in [('good', 'false', '&&', 'true', 'accept'), ('damaged', 'true', '&&', 'false', 'reject'), ('or', 'true', '||', 'true', 'accept')]:
        page = b.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://localhost:8000/#lesson-conditions'); page.wait_for_selector('.parts button', state='attached')
        if page.locator('.parts button').count() != 5: bad.append('parts')
        page.fill('#editor textarea', BASE % (damaged, op)); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")'); page.wait_for_selector('#verdict:not(:empty)')
        page.click('#tools')
        while page.is_enabled('#fwd'): page.click('#fwd')
        text = page.text_content('#text')
        bad += [(name, w) for w in [f'Switch: {side} side', f'Printed: {word}'] if w not in text]
        print(name, '|', page.text_content('.bolt .say'))
        page.click('#tools'); page.locator('.plant > canvas').screenshot(path=f'/tmp/sw_{name}.png'); page.close()
    print('bad:', bad, 'errors:', errors); b.close()
    if bad or errors: raise SystemExit(1)
