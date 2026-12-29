# Start `python -m http.server 8000` in the project folder, then: python tests/inspect_line.py
import json
from playwright.sync_api import sync_playwright

solution = next(l for l in json.load(open('data/factory.json'))['lessons'] if l['id'] == 'f-filter')['solutionCode']
failed = []
def check(name, ok, seen=''):
    print('PASS' if ok else 'FAIL', name, '' if ok else seen)
    if not ok: failed.append(name)

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1366, 'height': 768})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    def open_lesson():
        page.goto('about:blank'); page.goto('http://localhost:8000/#lesson-f-filter'); page.wait_for_selector('.line-bench button')
        page.click('#reset')
    scan = lambda: page.inner_text('.line-scan')
    def run(code):
        open_lesson(); page.fill('#editor textarea', code); page.click('#play'); page.wait_for_selector('#verdict:not(:empty)')

    # Autoplay stops at the second fruit and hides the answer until there is a guess.
    run(solution)
    page.wait_for_selector('.line-guess', timeout=15000)
    page.wait_for_timeout(1500)
    check('play pauses to ask', page.inner_text('#play') == '▶ Play' and 'Answer:' not in scan() and 'Orange' in scan(), scan())
    page.click('.line-guess button:text("Keep it")')
    check('play carries on after a guess', 'Pause' in page.inner_text('#play'), page.inner_text('#play'))
    page.wait_for_function("document.querySelector('.line-scan').textContent.includes('Answer:')")
    text = scan()
    check('working uses real values', all(t in text for t in ['!f.damaged', '!true', 'false', 'left out', 'different']), text)

    run(solution); page.wait_for_selector('.line-guess', timeout=15000)
    page.click('#play'); page.wait_for_function("document.querySelector('.line-scan').textContent.includes('Banana')", timeout=15000)
    check('pressing Play skips a question', True)
    run(solution); page.wait_for_selector('.line-guess', timeout=15000); page.click('.line-guess button >> nth=1')

    def pause():
        page.click('#play') if 'Pause' in page.inner_text('#play') else None
    def step():
        page.click('#fwd')
        # The stage redraws on the next animation frame, so wait for it before reading.
        page.evaluate("new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))")
    def rewind():
        while page.is_enabled('#back'): page.click('#back')
    def finish():
        pause()
        while page.is_enabled('#fwd'): step()
        return page.text_content('#text')
    text = finish()
    check('solution sorts the belt', 'Accepted box: Apple, Banana' in text and 'still in crates: Orange (damaged), Mango (damaged)' in text, text)
    check('solution passes', page.inner_text('#verdict').startswith('✓'))

    # Short cut: the right side of && is left unworked when the left is false.
    run(solution.replace('!f.damaged', 'f.name === "Apple" && !f.damaged'))
    pause(); rewind(); step(); step()
    while page.is_enabled('#fwd') and 'Orange' not in scan().split('\n')[0]: step()
    while page.is_enabled('#fwd') and 'Answer:' not in scan(): step()
    text = scan()
    check('unchecked side stays as written', '"Orange" === "Apple"' in text and 'false && !f.damaged' in text, text)

    # A named test and a test with several lines still explain themselves.
    run(solution.replace('batch.filter(f => !f.damaged)', 'batch.filter(good)') + '\nfunction good(f) {\n  if (f.damaged) {\n    return false;\n  }\n  return true;\n}')
    pause(); rewind(); step()
    while page.is_enabled('#fwd') and 'Answer:' not in scan(): step()
    check('named block test', 'f.damaged' in scan() and 'Answer: true' in scan(), scan())
    text = finish()
    check('named block test sorts', 'Accepted box: Apple, Banana' in text, text)

    # Damaging a fruit edits the code, and the next run treats it differently.
    open_lesson(); page.fill('#editor textarea', solution)
    page.click('.line-bench button >> nth=0')
    check('click damages the fruit in the code', 'name: "Apple", damaged: true' in page.input_value('#editor textarea'))
    page.click('#play'); page.wait_for_selector('#verdict:not(:empty)'); text = finish()
    check('damaged apple is left out', 'Accepted box: Banana' in text, text)

    # Numbers, a method call and an optional chain run as before.
    for name, test, want in [('method call', 'f.name.includes("an")', 'Accepted box: Orange (damaged), Banana, Mango (damaged)'),
                             ('optional chain', 'f.maker?.name !== "x" && !f.damaged', 'Accepted box: Apple, Banana')]:
        run(solution.replace('!f.damaged', test, 1)); text = finish()
        check(name, want in text, text + page.inner_text('#caption'))

    clipped = page.eval_on_selector('.line-stage', 'e => e.scrollHeight - e.clientHeight')
    check('working and fruit buttons are not clipped', clipped <= 1, clipped)
    avatar = page.evaluate("document.querySelector('.bolt-avatar').getBoundingClientRect().width")
    check('Bolt avatar keeps its size', avatar < 60, avatar)
    page.set_viewport_size({'width': 390, 'height': 844}); run(solution)
    check('no sideways scroll on a phone', page.evaluate("document.documentElement.scrollWidth <= innerWidth"))
    check('no page errors', not errors, errors)
    browser.close()
print('failed:', failed)
