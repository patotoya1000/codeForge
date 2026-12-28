# Start `python -m http.server 8000` in the project folder, then: python tests/finder.py
import json
from playwright.sync_api import sync_playwright
code = next(l for l in json.load(open('data/warehouse.json'))['lessons'] if l['id'] == 'w-find')['solutionCode']
ternary = code.replace('inventory.find(p => p.id === id)?.name ?? "Not found"', '{ const item = inventory.find(u => u.id === id); return item ? item.name : "Not found"; }').replace('id => {', 'id => {', 1)
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1366, 'height': 650}); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://localhost:8000/#lesson-w-find'); page.wait_for_selector('canvas')
    for name, src in (('solution', code), ('ternary', ternary)):
        page.locator('#drawer').is_visible() or page.click('#tools')
        page.locator('textarea').is_visible() or page.click('text=Show code'); page.fill('textarea', src); page.click('#play'); page.click('dialog.ask button:text("Skip")')
        page.wait_for_function("!document.querySelector('#play').disabled"); page.click('#play')
        seen = [page.text_content('#caption')]
        while page.is_enabled('#fwd'):
            page.click('#fwd'); seen.append(page.text_content('#caption'))
        print(name, [c.split('. ', 1)[1] for c in seen if 'Checked' in c])
        print(page.text_content('#compare'))
        print(page.text_content('#verdict'), '|', page.text_content('#text')[:40])
    box = page.locator('canvas').bounding_box(); print('canvas', round(box['width']), round(box['height']), 'fits', box['height'] < 500)
    page.click('#full'); print('full', page.locator('canvas').bounding_box()['height'] < 560)
    page.wait_for_timeout(600); page.locator('canvas').screenshot(path='/tmp/finder.png')
    print('errors:', errors); b.close()
