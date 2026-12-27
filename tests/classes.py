# Start `python -m http.server 8000` in the project folder, then: python tests/classes.py
import json
from playwright.sync_api import sync_playwright
lessons = [l for l in json.load(open('data/async.json'))['lessons'] if l['id'].startswith('c-')]
JS = '''async ([code, trace]) => { const { run } = await import('./js/runner.js');
  return new Promise(done => { const out = []; let steps = 0; run(code, e => { if (e.type === 'log') out.push(e.text); else if (e.type === 'step') steps++;
    else if (!['op','item','factory','limit'].includes(e.type)) done([out, e.type, e.text || '', steps]); }, trace); }); }'''
extra = 'class A { constructor(n) { this.n = n; } }\nclass B extends A { constructor() { super(2); this.m = 1; } get2() { return this.n; } }\nconsole.log(new B().get2());'
escape = 'class A {}\nconst k = "construct" + "or";\nA[k]("return 1")();'
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(); page.goto('http://localhost:8000')
    for name, code, want in [(l['id'], l['solutionCode'], l['expectedOutput']) for l in lessons] + [('super', extra, ['2'])]:
        for trace in (False, True):
            out, kind, text, steps = page.evaluate(JS, [code, trace])
            print(name, trace, 'OK' if out == want and kind == 'done' else (out, kind, text))
    print('escape', page.evaluate(JS, [escape, False])[:3])
    b.close()
