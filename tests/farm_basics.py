# Read the Tag and Price the Box draw their farm scenes from the real run.
from playwright.sync_api import sync_playwright
failed = []
SKY = '27,49,71,255'  # the scene background
def check(name, ok, seen=''):
    print('PASS' if ok else 'FAIL', name, '' if ok else seen)
    if not ok: failed.append(name)

with sync_playwright() as p:
    b = p.chromium.launch(); errors = []
    page = b.new_page(viewport={'width': 390, 'height': 800}, reduced_motion='reduce'); page.on('pageerror', lambda e: errors.append(str(e)))
    def run(lesson, code, shot):
        page.goto('about:blank'); page.goto(f'http://localhost:8000/#lesson-{lesson}'); page.wait_for_selector('#editor textarea')
        page.fill('#editor textarea', code); page.fill('#predict', 'x'); page.click('#play')
        page.wait_for_selector('#verdict:not(:empty)')
        if 'Pause' in page.inner_text('#play'): page.click('#play')
        while page.is_enabled('#fwd'): page.click('#fwd')
        page.wait_for_timeout(200)
        c = page.locator('.plant > canvas'); c.screenshot(path=f'/tmp/{shot}.png')
        return c.evaluate("c => c.getContext('2d').getImageData(2, 2, 1, 1).data.join()")
    check('tag scene', run('data-types', 'const weight = "150";\nconsole.log(typeof weight);\nconsole.log(Number(weight) + 50);', 'tags') == SKY)
    check('packing scene', run('operators', 'const apples = 17;\nconst boxSize = 5;\nconsole.log(Math.floor(apples / boxSize));\nconsole.log(apples % boxSize);', 'pack') == SKY)
    check('wrong answer still draws', run('operators', 'const apples = 17;\nconst boxSize = 5;\nconsole.log(apples / boxSize);', 'wrong') == SKY)
    check('box size 0 keeps plain boxes', run('operators', 'const apples = 17;\nconst boxSize = 0;\nconsole.log(1);', 'zero') != SKY)
    check('no page errors', not errors, errors); b.close()
if failed: raise SystemExit(1)
