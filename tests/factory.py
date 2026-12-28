# Production line lessons. Run all checks with: python tests/all.py
import json
from playwright.sync_api import sync_playwright
lessons = {l['id']: l for l in json.load(open('data/factory.json'))['lessons']}
failed = []
def check(name, ok, seen=''):
    print('PASS' if ok else 'FAIL', name, '' if ok else seen)
    if not ok: failed.append(name)

with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    def run(id, code):
        page.goto('about:blank'); page.goto('http://localhost:8000/#lesson-' + id); page.wait_for_selector('#editor textarea')
        page.fill('#editor textarea', code); page.click('#play'); page.wait_for_selector('#verdict:not(:empty)')
        return page.inner_text('#verdict')
    for id, l in lessons.items():
        verdict = run(id, l['solutionCode'])
        check(id + ' solution passes', 'Passed.' in verdict, verdict)
        verdict = run(id, l['starterCode'])
        check(id + ' starter does not pass', 'Passed.' not in verdict, verdict)
    solution = lessons['f-filter']['solutionCode']
    for test in ['f.damaged', 'false']:
        verdict = run('f-filter', solution.replace('!f.damaged', test))
        check(f'filter test "{test}" does not pass', 'Passed.' not in verdict, verdict)
    page.click('#reset')
    check('reset clears the verdict', page.inner_text('#verdict') == '')
    check('no page errors', not errors, errors); b.close()
if failed: raise SystemExit(1)
