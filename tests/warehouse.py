# Start `python -m http.server 8000` in the project folder, then: python tests/warehouse.py
from playwright.sync_api import sync_playwright
WANT = {'w-add': ['4'], 'w-find': ['Banana chips', 'Not found'], 'w-update': ['20'], 'w-expired': ["[ 'P3' ]"], 'w-total': ['25'],
        'w-ship': ['2'], 'w-types': ["[ 'drink', 'snack' ]"], 'w-map': ['Mango juice', 'Not found'], 'w-copy': ['Apple juice 9'], 'w-unpack': ['Apple juice', 'no name in rest']}
RUN = '''async ([code, trace]) => { const { run } = await import('./js/runner.js');
  return new Promise(done => { const out = []; let last;
    run(code, e => { if (e.type === 'log') out.push(e.text); else if (e.type === 'step') last = e.step;
      else if (!['op', 'factory', 'item'].includes(e.type)) done({ out, end: e.type, text: e.text, last }); }, trace); }); }'''
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1366, 'height': 768}); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://localhost:8000')
    lessons = page.evaluate("async () => (await (await fetch('data/warehouse.json')).json()).lessons")
    for l in lessons:
        for trace in (False, True):
            r = page.evaluate(RUN, [l['solutionCode'], trace])
            if r['out'] != WANT[l['id']] or r['end'] != 'done': print('FAIL', l['id'], trace, r['out'], r['end'], r['text'])
    copy = page.evaluate(RUN, [lessons[8]['solutionCode'], True])['last']
    print({v['name']: v['value'] for v in copy['scopes'][0]['vars'] if v['name'] in ('box', 'copy')})
    print(page.evaluate('''async () => { const { check } = await import('./js/inventory.js');
      const ok = { id: 'a', name: 'n', type: 't', quantity: 1, productionDate: '2026-01-01', expiryDate: '2026-06-15', status: 's', location: 'l' };
      const cases = [ok, { ...ok, id: 'b', quantity: 0 }, { ...ok, id: 'c', quantity: -1 }, { ...ok, id: 'd', expiryDate: undefined },
        { ...ok, id: 'e', expiryDate: '2026-02-30' }, ok, { ...ok, id: 'f', expiryDate: '2026-06-14' }];
      return [check(cases).map(c => c.state), check([]).length]; }'''))
    page.goto('http://localhost:8000/#lesson-w-update'); page.wait_for_selector('canvas')
    page.locator('#drawer').is_visible() or page.click('#tools'); page.fill('textarea', lessons[2]['solutionCode']); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")'); page.wait_for_function("!document.querySelector('#play').disabled"); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")')
    while page.is_enabled('#fwd'): page.click('#fwd')
    print(page.text_content('#text')); page.screenshot(path='/tmp/ware.png'); print('errors:', errors); b.close()
