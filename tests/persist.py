# Start `python -m http.server 8000` in the project folder, then: python tests/persist.py
import json
from playwright.sync_api import sync_playwright
U = 'http://localhost:8000/'
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(U)
    lessons = [l for f in ['lessons', 'factory', 'warehouse', 'shipping', 'errors', 'async'] for l in json.load(open(f'data/{f}.json'))['lessons']]
    def go(l, code):
        page.goto(U + '#lesson-' + l['id']); page.wait_for_selector('canvas')
        if page.locator('textarea').is_hidden(): page.click('text=Show code')
        page.fill('textarea', code); page.click('#play')
        if page.locator('dialog.ask').is_visible(): page.click('dialog.ask button:text-is("Skip")')
        page.wait_for_function("document.querySelector('#verdict').textContent !== ''"); return page.inner_text('#verdict')
    failed = []
    def check(name, ok, seen=''):
        print('PASS' if ok else 'FAIL', name, '' if ok else seen)
        if not ok: failed.append(name)
    bad = [l['id'] for l in lessons if 'Passed.' not in go(l, l['solutionCode'])]
    check('every solution passes', not bad, bad)
    early = [l['id'] for l in lessons if 'Passed.' in go(l, l['starterCode'])]
    check('no starter already passes', not early, early)
    go(lessons[0], 'console.log("wrong")'); page.reload(); page.wait_for_selector('canvas')
    check('draft kept', page.input_value('textarea') == 'console.log("wrong")')
    page.goto(U + '#home'); page.wait_for_selector('progress')
    value = page.get_attribute('progress', 'value')
    check('progress kept after reload', value == str(len(lessons)), value)
    check('bad import rejected', page.evaluate("async () => !(await (await import('./js/repo.js')).repo.importData('{\"a\":1}'))"))
    page.evaluate("localStorage.setItem('codelab.v1', '{broken')"); page.reload(); page.wait_for_selector('progress')
    check('unreadable save kept aside', page.evaluate("localStorage.getItem('codelab.v1.unreadable')") == '{broken')
    check('no page errors', not errors, errors); b.close()
    if failed: raise SystemExit(1)
