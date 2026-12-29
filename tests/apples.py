# Label the Crate draws the count as apples; other values keep the plain box.
from playwright.sync_api import sync_playwright
failed = []
def check(name, ok, seen=''):
    print('PASS' if ok else 'FAIL', name, '' if ok else seen)
    if not ok: failed.append(name)
# Pixels in the apple's red, which nothing else on this stage uses.
RED = """() => { const c = document.querySelector('.plant > canvas');
  // Only the count crate: right of the farmer, above the planks.
  const k = c.width / 360;
  const d = c.getContext('2d').getImageData(256 * k, 100 * k, 104 * k, 66 * k).data; let n = 0;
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
    none, three, five, twenty = red(0), red(3), red(5), red(20)
    check('count 0 draws an empty crate', none == 0, none)
    check('count 3 draws 3 apples', three == one * 3, three)
    # The second row overlaps the first a little, so these only have to grow.
    check('a bigger count draws a bigger heap', three < five < twenty, (three, five, twenty))
    for value in ['-2', '2.5', '"three"']:
        red(value); check(f'count {value} keeps the plain boxes', page.evaluate("document.querySelector('.plant > canvas').height / document.querySelector('.plant > canvas').width") < 0.3)
    def farmer(body):
        page.goto('about:blank'); page.goto('http://localhost:8000/#lesson-variables'); page.wait_for_selector('#editor textarea')
        page.fill('#editor textarea', 'let count = 3;\n' + body + '\nconsole.log(count);'); page.fill('#predict', 'x'); page.click('#play')
        page.wait_for_selector('#verdict:not(:empty)')
        if 'Pause' in page.inner_text('#play'): page.click('#play')
        while page.is_enabled('#back'): page.click('#back')
        seen = page.text_content('#text')
        while page.is_enabled('#fwd'):
            page.click('#fwd'); page.wait_for_timeout(60); seen += page.text_content('#text')
        return seen
    check('farmer brings fruit in', 'brought in 2' in farmer('count = count + 2;'))
    check('farmer takes fruit out', 'took out 2' in farmer('count = count - 2;'))
    check('no farmer action on an error', 'the farmer' not in farmer('count = missing + 2;'))
    check('no page errors', not errors, errors); b.close()
if failed: raise SystemExit(1)
