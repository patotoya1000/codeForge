# Start `python -m http.server 8000` in the project folder, then: python tests/run.py
import json
from playwright.sync_api import sync_playwright
lessons = json.load(open('data/lessons.json'))['lessons']
cases = [(l['id'], l['solutionCode'], l['expectedOutput']) for l in lessons]
cases += [(l['id'] + ' variation', l['variation']['solutionCode'], l['variation']['expectedOutput']) for l in lessons]
cases += [
  ('values', 'console.log("a", 2, true, [1,"b"], {n: 1})', ["a 2 true [ 1, 'b' ] { n: 1 }"]),
  ('syntax', 'const = 1', 'Syntax error'), ('runtime', 'const x = null; x.name;', 'Runtime error'),
  ('loop', 'while (true) {}', 'Time limit'), ('flood', 'while (true) { console.log(1) }', 'Too much output'),
  ('fetch', 'fetch("/")', 'Not supported'), ('window', 'self.close()', 'Not supported'),
  ('eval', 'eval("1")', 'Not supported'), ('escape', 'const f = () => 1; f.constructor("return 1")', 'Not supported'),
  ('dynamic escape', 'const f = () => 1; const k = "construct" + "or"; f[k]("return 1")();', 'Runtime error'),
  ('leak 1', 'const a = 1; console.log(a)', ['1']), ('leak 2', 'console.log(typeof a)', ['undefined']),
]
JS = '''async code => { const { run } = await import('./js/runner.js');
  return new Promise(done => { const out = [];
    run(code, e => { if (e.type === 'log') out.push(e.text); else if (!['op', 'factory', 'item'].includes(e.type)) done({ out, e }); }); }); }'''
failed = 0
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://localhost:8000')
    for name, code, want in cases:
        r = page.evaluate(JS, code)
        if isinstance(want, list):
            ok = r['out'] == want and r['e']['type'] == 'done'
        else:
            labels = {'syntax': 'Syntax error', 'runtime': 'Runtime error', 'timeout': 'Time limit', 'unsupported': 'Not supported'}
            ok = want in (labels.get(r['e'].get('kind')), ) or want in r['e'].get('text', '')
        failed += not ok
        print('PASS' if ok else 'FAIL', name, '' if ok else r)
    page.goto('http://localhost:8000/#lesson-variables')
    page.click('#run'); page.wait_for_selector('#output .log')
    print('UI output:', page.inner_text('#output'))
    page.fill('textarea', 'while (true) {}'); page.click('#run'); page.click('#stop')
    print('UI stop:', page.inner_text('#output'))
    print('page errors:', errors)
    browser.close()
print(f'{len(cases) - failed}/{len(cases)} passed')
