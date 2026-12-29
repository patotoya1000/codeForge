# Prediction prompt, stepped hints, explanation and variation on the Basics lessons.
import json
from playwright.sync_api import sync_playwright
lessons = json.load(open('data/lessons.json', encoding='utf-8'))['lessons']
failed = []
def check(name, ok, seen=''):
    print('PASS' if ok else 'FAIL', name, '' if ok else seen)
    if not ok: failed.append(name)

with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    def go(route):
        page.goto('about:blank'); page.goto('http://localhost:8000/#lesson-' + route); page.wait_for_selector('#editor textarea')
    def verdict():
        page.wait_for_selector('#verdict:not(:empty)'); return page.inner_text('#verdict')
    for l in lessons:
        id = l['id']; go(id)
        hint = page.locator('#guide + details')
        check(id + ' hint is offered', hint.is_visible())
        hint.locator('summary').click()
        check(id + ' starts with one hint', hint.locator('li').count() == 1)
        while hint.locator('button').is_visible(): hint.locator('button').click()
        check(id + ' reveals every hint', hint.locator('li').count() == len(l['hints']))
        page.fill('#editor textarea', l['solutionCode']); page.click('#play')
        check(id + ' asks for a prediction', page.is_visible('dialog.ask'))
        page.click('dialog.ask button:text-is("Skip")')
        text = verdict()
        check(id + ' explains after a pass', l['explanation'] in text and l['variation']['task'] in text, text)
        page.click('#verdict a'); page.wait_for_function('text => document.querySelector("#task").textContent === text', arg=l['variation']['task'])
        check(id + ' variation has its own starter', page.input_value('#editor textarea') == l['variation']['starterCode'])
        page.fill('#predict', 'guess'); page.click('#play')
        check(id + ' variation starter does not pass', 'Passed.' not in verdict())
        go(id + '~v')
        page.fill('#editor textarea', l['variation']['solutionCode']); page.fill('#predict', 'guess'); page.click('#play')
        text = verdict()
        check(id + ' variation passes', 'Passed.' in text, text)
        for label, code, ok in [('an earlier log', 'console.log("checking");\n' + l['solutionCode'], True),
                                ('a later log', l['solutionCode'] + '\nconsole.log("after");', False)]:
            go(id); page.fill('#editor textarea', code); page.fill('#predict', 'guess'); page.click('#play')
            text = verdict()
            check(f'{id} with {label}', ('Passed.' in text) == ok, text)
    check('no page errors', not errors, errors); b.close()
if failed: raise SystemExit(1)
