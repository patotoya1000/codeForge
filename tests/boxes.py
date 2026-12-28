# Start `python -m http.server 8000` in the project folder, then: python tests/boxes.py
from playwright.sync_api import sync_playwright
CODE = {
  'solution': 'const fruit = "Apple";\nlet count = 3;\ncount = count + 2;\nconsole.log(fruit, count);',
  'const write': 'const fruit = "Apple";\nlet count = 3;\nfruit = "Mango";\nconsole.log(fruit, count);',
}
with sync_playwright() as p:
    b = p.chromium.launch(); errors = []; bad = []
    for name, code in CODE.items():
        page = b.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://localhost:8000/#lesson-variables'); page.wait_for_selector('.parts button', state='attached')
        if page.locator('.parts button').count() != 5: bad.append('parts')
        page.fill('#editor textarea', code); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")'); page.wait_for_selector('#verdict:not(:empty)')
        page.click('#tools')
        while page.is_enabled('#fwd'): page.click('#fwd')
        text = page.text_content('#text')
        want = ['const fruit: \'Apple\'', 'let count: 5'] if name == 'solution' else ['cannot reassign', 'let count: 3']
        bad += [(name, w) for w in want if w not in text]
        if name == 'solution' and 'cannot' in text: bad.append('false lock')
        page.screenshot(path=f'/tmp/{name.replace(" ", "_")}.png', full_page=True); page.close()
    print('bad:', bad, 'errors:', errors); b.close()
