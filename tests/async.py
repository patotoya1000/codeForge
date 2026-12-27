# Start `python -m http.server 8000` in the project folder, then: python tests/async.py
from playwright.sync_api import sync_playwright
RUN = '''async ([code, trace]) => { const { run } = await import('./js/runner.js');
  return new Promise(done => { const out = []; run(code, e => { if (e.type === 'log') out.push(e.text);
    else if (!['op', 'factory', 'item', 'step', 'limit'].includes(e.type)) done(out.join(',') + '|' + (e.kind ?? e.type) + ' ' + (e.text ?? '')); }, trace); }); }'''
CASES = [
  ('setTimeout(() => console.log("t"), 0); Promise.resolve().then(() => console.log("p")); console.log("s");', 's,p,t|done'),
  ('setTimeout(() => console.log(2), 5000); setTimeout(() => console.log(1), 10);', '1,2|done'),
  ('async function f() { throw new Error("boom"); } f();', 'boom'),
  ('setTimeout(() => { throw new Error("late"); }, 1);', 'late'),
  ('async function f() { try { await fetch("/offline"); } catch (e) { console.log(e.message); } } f();', 'Failed to fetch|done'),
  ('const f = async () => 1; const k = "construct" + "or"; f[k]("return 1");', 'runtime'),
  ('function f() { Promise.resolve().then(f); } f();', 'timeout'),
]
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(); page.goto('http://localhost:8000')
    for code, want in CASES:
        for trace in (False, True):
            got = page.evaluate(RUN, [code, trace])
            if want not in got: print('FAIL', trace, code[:50], got)
    print('async cases done'); b.close()
