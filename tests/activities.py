# Start `python -m http.server 8000` in the project folder, then: python tests/activities.py
import json
from playwright.sync_api import sync_playwright
acts = json.load(open('data/activities.json'))
with sync_playwright() as p:
    b = p.chromium.launch(); errors = []; bad = []; count = 0
    page = b.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    page.on('pageerror', lambda e: errors.append(str(e)))
    def play(code, guess):
        page.click('#tools'); page.click('#reset'); page.click('#tools')
        page.fill('#editor textarea', code); page.fill('#predict', guess); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")')
        page.wait_for_selector('#verdict:not(:empty)', timeout=20000)
        return page.inner_text('#verdict').startswith('✓')
    for lesson, items in acts.items():
        for n, a in enumerate(items, 1):
            count += 1
            page.goto('about:blank'); page.goto(f'http://localhost:8000/#lesson-{lesson}~{n}'); page.wait_for_selector('#practice a')
            predict = a.get('kind') == 'predict'
            wrong = play(a['starterCode'], 'nope')
            right = play(a.get('solutionCode', a['starterCode']), ', '.join(a['expectedOutput']) if predict else '')
            if wrong or not right: bad.append((lesson, n, wrong, right, page.inner_text('#verdict')))
    # Printing only the sample answer must not pass a Build problem that is tested with more inputs.
    page.goto('about:blank'); page.goto('http://localhost:8000/#lesson-functions~3'); page.wait_for_selector('#practice a')
    if play('function boxes() { return 3; }\nconsole.log(boxes(10, 4));', ''): bad.append('hardcoded passed')
    page.goto('http://localhost:8000/#lesson-functions'); page.wait_for_selector('.parts button', state='attached')
    play('function label(name) {\n  return "Fresh " + name;\n}\nconsole.log(label("Apple"));', '')
    page.click('#tools')
    while page.is_enabled('#fwd'): page.click('#fwd')
    if "Fresh Apple" not in page.text_content('#text'): bad.append('machine')
    page.click('#tools'); page.screenshot(path='/tmp/fn.png', full_page=True)
    print(count, 'problems, bad:', bad, 'errors:', errors); b.close()
