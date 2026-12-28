# Start `python -m http.server 8000` in the project folder, then: python tests/bolt.py
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1366, 'height': 900}); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    # The inspection line stops to ask for a guess; answer it so the run can finish.
    page.add_init_script("new MutationObserver(() => document.querySelector('.line-guess button')?.click()).observe(document, { childList: true, subtree: true })")
    say = lambda: page.inner_text('.bolt .say')
    for name, test in [('starter', 'true'), ('solution', '!f.damaged'), ('reversed', 'f.damaged'), ('syntax', '(')]:
        page.goto('about:blank'); page.goto('http://localhost:8000/#lesson-f-filter'); page.wait_for_selector('.bolt')
        page.fill('textarea', page.input_value('textarea').split('batch.filter')[0] + f'batch.filter(f => {test});')
        page.click('#play')
        page.wait_for_function("/box|error|Clean/i.test(document.querySelector('.bolt .say').textContent)", timeout=30000)
        print(name, '|', say(), '|', page.locator('#text li').all_text_contents())
    for _ in range(4): page.click('[data-a=hint]')
    print(say()); page.screenshot(path='/tmp/bolt.png', full_page=True)
    page.goto('http://localhost:8000/#lesson-f-conditions'); page.wait_for_selector('canvas')
    print('other lesson has Bolt:', page.locator('.bolt').count(), 'errors:', errors); b.close()
