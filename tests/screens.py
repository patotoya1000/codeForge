# Start `python -m http.server 8000` in the project folder, then: python tests/screens.py
from playwright.sync_api import sync_playwright
USER = '''const batch = [
  { name: "Apple", damaged: false }, { name: "Orange", damaged: true },
  { name: "Banana", damaged: false }, { name: "Mango", damaged: true }
];
const small = [{ name: "Kiwi" }];
function names(list) {
  const output = [];
  for (let i = 0; i < list.length; i++) {
    output.push(list[i].name);
  }
  return output;
}
const output = names(batch);
console.log(output);
console.log(names(small));'''
def play(page):
    page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text("Skip")'); page.wait_for_function("!document.querySelector('#play').disabled"); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")')
    while page.is_enabled('#fwd'): page.click('#fwd')
    page.wait_for_timeout(300)
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1366, 'height': 768}); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://localhost:8000/#lesson-f-functions'); page.wait_for_selector('canvas')
    page.locator('#drawer').is_visible() or page.click('#tools'); page.fill('textarea', USER); play(page)
    print(page.text_content('#text')); page.screenshot(path='/tmp/user.png')
    ids = page.evaluate("async () => (await Promise.all(['lessons','factory','warehouse'].map(async f => (await (await fetch(`data/${f}.json`)).json()).lessons))).flat()")
    bad = []
    for l in ids:
        if l['id'] == 'filter-map': continue
        page.goto('http://localhost:8000/#lesson-' + l['id']); page.wait_for_selector('canvas')
        page.locator('#drawer').is_visible() or page.click('#tools'); page.fill('textarea', l['solutionCode']); play(page)
        if 'Stopped with' in page.inner_text('#caption') or not page.text_content('#text'): bad.append(l['id'])
    print('lessons checked:', len(ids) - 1, 'bad:', bad)
    page.goto('http://localhost:8000/#lesson-variables'); page.wait_for_selector('canvas')
    page.locator('#drawer').is_visible() or page.click('#tools'); page.fill('textarea', 'while (true) {}'); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")'); page.click('#stop'); print(page.inner_text('#caption'))
    page.locator('#drawer').is_visible() or page.click('#tools'); page.fill('textarea', 'const = 1'); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")'); page.wait_for_function("!document.querySelector('#play').disabled"); print(page.inner_text('#caption'))
    print('errors:', errors); b.close()
