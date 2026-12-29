# During a run on a desktop screen the page must not scroll, and long editor lines must wrap.
import json
from playwright.sync_api import sync_playwright
lessons = [l for f in ['lessons', 'factory', 'warehouse', 'shipping', 'errors', 'async'] for l in json.load(open(f'data/{f}.json', encoding='utf-8'))['lessons']]
failed = []
def check(name, ok, seen=''):
    print('PASS' if ok else 'FAIL', name, '' if ok else seen)
    if not ok: failed.append(name)

with sync_playwright() as p:
    b = p.chromium.launch(); errors = []
    for h in [768, 640]:
        page = b.new_page(viewport={'width': 1366, 'height': h}); page.on('pageerror', lambda e: errors.append(str(e)))
        bad = {}
        for l in lessons:
            page.goto('about:blank'); page.goto('http://localhost:8000/#lesson-' + l['id']); page.wait_for_selector('textarea', state='attached')
            if page.locator('textarea').is_hidden(): page.click('text=Show code')
            page.fill('textarea', l['solutionCode'])
            if page.locator('#predict').is_visible(): page.fill('#predict', 'x')
            page.click('#play')
            if page.locator('dialog.ask').is_visible(): page.click('dialog.ask button:text-is("Skip")')
            page.wait_for_selector('#verdict:not(:empty)', state='attached'); page.wait_for_timeout(150)
            over = page.evaluate("Math.max(document.documentElement.scrollHeight - innerHeight, document.querySelector('main').scrollHeight - document.querySelector('main').clientHeight)")
            if over > 1: bad[l['id']] = over
        check(f'no page scrolling at 1366x{h}', not bad, bad)
        page.close()
    page = b.new_page(viewport={'width': 1366, 'height': 768}); page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://localhost:8000/#lesson-variables'); page.wait_for_selector('#editor textarea')
    page.fill('#editor textarea', 'const a = "' + 'word ' * 40 + '";\nconsole.log(a);')
    sizes = page.evaluate("[document.querySelector('textarea').scrollWidth - document.querySelector('textarea').clientWidth, [...document.querySelectorAll('.editor pre div')].map(d => d.offsetHeight)]")
    check('long lines wrap', sizes[0] <= 1, sizes)
    check('line numbers follow wrapped lines', sizes[1][0] > sizes[1][1] * 1.5, sizes)
    check('no page errors', not errors, errors); b.close()
if failed: raise SystemExit(1)
