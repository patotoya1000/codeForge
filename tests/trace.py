# Start `python -m http.server 8000` in the project folder, then: python tests/trace.py
import json
from playwright.sync_api import sync_playwright
lessons = json.load(open('data/lessons.json'))['lessons']
codes = [l['solutionCode'] for l in lessons] + [l['variation']['solutionCode'] for l in lessons]
codes += ['let n = 0; while (n < 3) n++; console.log(n)',
  'const f = x => ({ v: x }); console.log(f(2))',
  'function add(a, b = 2) { if (a) return a + b\n return 0 }\nconst r = add(1); console.log(r)',
  'let x = 1; { let x = 2; console.log(x) } console.log(x)',
  'for (let i = 0; i < 5; i++) { if (i === 1) continue; else if (i === 3) break; console.log(i) }',
  'const o = null; console.log(1); o.name']
JS = '''async ([code, trace]) => { const { run } = await import('./js/runner.js');
  return new Promise(done => { const out = [], steps = []; let limit = false;
    run(code, e => { if (e.type === 'log') out.push(e.text); else if (e.type === 'step') steps.push(e.step);
      else if (e.type === 'limit') limit = true; else if (!['op', 'factory', 'item'].includes(e.type)) done({ out, steps, limit, end: e.type + (e.kind || '') }); }, trace); }); }'''
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://localhost:8000')
    t = lambda c: page.evaluate(JS, [c, True])
    bad = [c for c in codes if (lambda a, r: (a['out'], a['end']) != (r['out'], r['end']) or not a['steps'])(t(c), page.evaluate(JS, [c, False]))]
    print('same as ordinary run:', len(codes) - len(bad), '/', len(codes), bad)
    vals = lambda s: {v['name']: v['value'] for f in s['scopes'] for v in f['vars']}
    r = t('let a = 1;\na = 5;')
    print('assignment:', [vals(s)['a'] for s in r['steps']])
    r = t('function label(name) { return "Fresh " + name; }\nconst x = label("Kiwi");')
    print('call:', [(s['note'], vals(s)) for s in r['steps']])
    print('hidden:', r['steps'][-1]['hidden'])
    r = t('const a = { q: 1 };\nconst b = a;\nb.q = 8;')
    print('reference:', vals(r['steps'][-1]))
    r = t('for (let i = 0; i < 600; i++) {}'); print('limit:', r['limit'], len(r['steps']))
    page.goto('http://localhost:8000/#lesson-objects')
    page.click('#trace'); page.wait_for_selector('#steps table'); page.click('#next'); page.click('#next')
    print('UI:', page.inner_text('#steps'))
    page.fill('textarea', 'let z = 1'); print('cleared on edit:', page.inner_text('#steps') == '')
    print('page errors:', errors); b.close()
