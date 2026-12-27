# Start `python -m http.server 8000` in the project folder, then: python tests/dom.py
import json
from playwright.sync_api import sync_playwright
lessons = [l for l in json.load(open('data/async.json'))['lessons'] if 'actions' in l]
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    for l in lessons:
        for kind in ('starterCode', 'solutionCode'):
            page.goto('about:blank'); page.goto('http://localhost:8000/#lesson-' + l['id']); page.wait_for_selector('textarea'); page.wait_for_timeout(300)
            page.fill('textarea', l[kind]); page.click('#play')
            page.wait_for_function("/assed/.test(document.querySelector('#verdict').textContent)", timeout=10000)
            print(l['id'], kind, page.text_content('#verdict')[:10])
    print('errors:', errors); b.close()
