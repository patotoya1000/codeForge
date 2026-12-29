# Home page region cards: every lesson sits in exactly one region, none locked, progress counted.
import json
from playwright.sync_api import sync_playwright
regions = json.load(open('data/world-map.json', encoding='utf-8'))['regions']
ids = [l['id'] for f in ['lessons', 'factory', 'warehouse', 'shipping', 'errors', 'async'] for l in json.load(open(f'data/{f}.json', encoding='utf-8'))['lessons']]
failed = []
def check(name, ok, seen=''):
    print('PASS' if ok else 'FAIL', name, '' if ok else seen)
    if not ok: failed.append(name)
mapped = [i for r in regions for i in r['lessonIds']]
check('every lesson is mapped once', sorted(mapped) == sorted(ids), (len(mapped), len(ids)))

with sync_playwright() as p:
    b = p.chromium.launch(); errors = []
    for width in [1366, 390]:
        page = b.new_page(viewport={'width': width, 'height': 800}); page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://localhost:8000/#home'); page.wait_for_selector('.region')
        check(f'six cards at {width}', page.locator('.region').count() == 6)
        check(f'no sideways scroll at {width}', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        check(f'every lesson is still linked at {width}', all(page.locator(f'.line a[href="#lesson-{i}"]').count() for i in ids))
        page.locator('.region button').nth(3).click()
        check(f'button jumps to its list at {width}', page.evaluate('document.activeElement.textContent') == regions[3]['section'])
        page.screenshot(path=f'/tmp/home_{width}.png'); page.evaluate('scrollTo(0, 0)'); page.screenshot(path=f'/tmp/top_{width}.png')
        page.close()
    page = b.new_page(); page.goto('http://localhost:8000/#lesson-variables'); page.wait_for_selector('#editor textarea')
    page.fill('#editor textarea', json.load(open('data/lessons.json', encoding='utf-8'))['lessons'][0]['solutionCode']); page.fill('#predict', 'x'); page.click('#play')
    page.wait_for_selector('#verdict:not(:empty)'); page.goto('http://localhost:8000/#home'); page.wait_for_selector('.region')
    check('a pass counts in its region', page.locator('.region progress').first.get_attribute('value') == '1')
    check('no page errors', not errors, errors); b.close()
if failed: raise SystemExit(1)
