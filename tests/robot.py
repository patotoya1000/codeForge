# Start `python -m http.server 8000` in the project folder, then: python tests/robot.py
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1366, 'height': 768}); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    # The inspection line stops to ask for a guess; answer it so the run can finish.
    page.add_init_script("new MutationObserver(() => document.querySelector('.line-guess button')?.click()).observe(document, { childList: true, subtree: true })")
    page.goto('http://localhost:8000/#lesson-f-filter'); page.wait_for_selector('.bolt'); page.wait_for_timeout(500)
    page.fill('textarea', page.input_value('textarea').replace('f => true', 'f => !f.damaged'))
    before = page.input_value('textarea'); page.click('text=Shuffle'); print('shuffled:', before != page.input_value('textarea'))
    page.click('#full'); page.screenshot(path='/tmp/idle.png')
    page.click('.controls >> text="Step"'); page.wait_for_timeout(1500)
    print('after one Step, playing:', 'Pause' in page.inner_text('#play'))
    for _ in range(5): page.click('.controls >> text="Step"')
    page.wait_for_timeout(600); page.screenshot(path='/tmp/mid.png')
    page.click('#play'); page.wait_for_function("document.querySelector('.bolt .say').textContent.includes('Clean')")
    print(page.text_content('#verdict')[:12]); page.click('#reset'); page.wait_for_timeout(300); print('errors:', errors); b.close()
