# Label the Crate draws the count as apples; other values keep the plain box.
from playwright.sync_api import sync_playwright
failed = []
def check(name, ok, seen=''):
    print('PASS' if ok else 'FAIL', name, '' if ok else seen)
    if not ok: failed.append(name)
# Pixels in the apple's red, which nothing else on this stage uses.
RED = """() => { const c = document.querySelector('.plant > canvas');
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i] === 217 && d[i + 1] === 58 && d[i + 2] === 50) n++; return n; }"""

with sync_playwright() as p:
    b = p.chromium.launch(); errors = []
    page = b.new_page(viewport={'width': 1366, 'height': 640}, reduced_motion='reduce'); page.on('pageerror', lambda e: errors.append(str(e)))
    def red(value):
        page.goto('about:blank'); page.goto('http://localhost:8000/#lesson-variables'); page.wait_for_selector('#editor textarea')
        page.fill('#editor textarea', f'let count = {value};\nconsole.log(count);'); page.fill('#predict', 'x'); page.click('#play')
        page.wait_for_selector('#verdict:not(:empty)')
        if 'Pause' in page.inner_text('#play'): page.click('#play')
        while page.is_enabled('#fwd'): page.click('#fwd')
        page.wait_for_timeout(200)
        return page.evaluate(RED)
    one = red(1)
    check('one apple is drawn', one > 0, one)
    for value, apples in [(0, 0), (3, 3), (5, 5), (20, 5)]:
        seen = red(value); check(f'count {value} draws {apples} apples', seen == one * apples, seen)
    for value in ['-2', '2.5', '"three"']:
        seen = red(value); check(f'count {value} draws no apples', seen == 0, seen)
    check('no page errors', not errors, errors); b.close()
if failed: raise SystemExit(1)
