# Start `python -m http.server 8000` in the project folder, then: python tests/factory.py
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://localhost:8000/#lesson-f-filter')
    def go(id, edit=None, button='#run'):
        page.goto('http://localhost:8000/#lesson-' + id); page.wait_for_selector('textarea')
        page.evaluate("async id => { const d = await (await fetch('data/factory.json')).json(); const t = document.querySelector('textarea'); t.value = d.lessons.find(l => l.id === id).solutionCode; t.dispatchEvent(new Event('input')); }", id)
        if edit: page.fill('textarea', edit(page.input_value('textarea')))
        page.click(button); page.wait_for_selector('#factory .station, #factory p')
        page.wait_for_timeout(200)
        print(f'--- {id} {button}\n', page.inner_text('#factory').replace('\n', ' | '), '\n out:', page.inner_text('#output').replace('\n', ' | '))
    for i in ['f-conditions', 'f-functions', 'f-filter', 'f-map', 'f-foreach', 'f-line']: go(i)
    go('f-filter', lambda c: c.replace('!f.damaged', 'f.damaged'))
    go('f-filter', lambda c: c.replace('!f.damaged', 'false'))
    go('f-line', button='#trace')
    page.click('#reset'); print('reset:', page.inner_text('#factory'), page.inner_text('#output'))
    page.set_viewport_size({'width': 1366, 'height': 768}); page.click('#run'); page.wait_for_timeout(1500); page.screenshot(path='/tmp/shot.png', full_page=True)
    print('page errors:', errors); b.close()
