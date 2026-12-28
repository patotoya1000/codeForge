# Start `python -m http.server 8000` in the project folder, then: python tests/rooms.py
from playwright.sync_api import sync_playwright
OK = 'const factory = "North";\nfunction stamp() {\n  const code = "A1";\n  return factory + "-" + code;\n}\nconsole.log(stamp());\nconsole.log(typeof code);'
with sync_playwright() as p:
    b = p.chromium.launch(); errors = []; bad = []
    for name, code, want in [('closed', OK, 'is closed: cannot see code'), ('lost', OK.replace('typeof code', 'code'), 'code cannot be seen from here')]:
        page = b.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://localhost:8000/#lesson-scope'); page.wait_for_selector('.parts button', state='attached')
        page.fill('#editor textarea', code); page.click('#play'); page.locator('dialog.ask').is_visible() and page.click('dialog.ask button:text-is("Skip")'); page.wait_for_selector('#verdict:not(:empty)')
        page.click('#tools'); inside = False
        while page.is_enabled('#back'): page.click('#back')
        while page.is_enabled('#fwd'):
            page.click('#fwd'); inside = inside or 'Function stamp (you are here)' in page.text_content('#text')
        if not inside: bad.append((name, 'room'))
        if want not in page.text_content('#text'): bad.append((name, want))
        page.click('#tools'); page.locator('canvas').screenshot(path=f'/tmp/room_{name}.png')
        page.click('#menu'); box = page.locator('#navdrawer').bounding_box()
        if round(box['x'] + box['width']) != 390 or box['x'] < 50: bad.append(('menu', box))
        page.close()
    print('bad:', bad, 'errors:', errors); b.close()
