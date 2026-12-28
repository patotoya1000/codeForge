# Start `python -m http.server 8000` in the project folder, then: python tests/guide.py
import json, glob
from playwright.sync_api import sync_playwright
lessons = [l for f in glob.glob('data/*.json') for l in json.load(open(f)).get('lessons', []) if 'parts' not in l.get('guide', {})]
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(); errors = []; bad = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    for l in lessons:
        page.goto('about:blank'); page.goto('http://localhost:8000/#lesson-' + l['id']); page.wait_for_selector('.parts button', state='attached')
        learn = page.locator('.focus-bar button:text-is("Learn")')
        if learn.count(): learn.click()  # focus layout keeps the guide in a side sheet
        else: page.eval_on_selector('#guide', 'd => d.open = true')
        for name, key in [('What', 'what'), ('How', 'how'), ('Why', 'why')]:
            page.click(f'.parts button:text-is("{name}")')
            if l['guide'][key] not in page.inner_text('#guide'): bad.append((l['id'], name))
    # A lesson without how/why must still load.
    def strip(route):
        d = route.fetch().json()
        for l in d['lessons']: l['guide'].pop('how'); l['guide'].pop('why')
        route.fulfill(json=d)
    page.route('**/data/factory.json', strip)
    page.goto('about:blank'); page.goto('http://localhost:8000/#lesson-f-map'); page.wait_for_selector('.parts button', state='attached')
    print(len(lessons), 'lessons, bad:', bad, 'parts without how/why:', page.locator('.parts button').count(), 'errors:', errors); b.close()
    if bad or errors: raise SystemExit(1)
