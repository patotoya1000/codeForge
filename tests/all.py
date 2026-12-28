# One command for every check: python tests/all.py   (needs Playwright with Chromium)
# Starts its own server on port 8000, so stop any other server on that port first.
import functools, http.server, pathlib, re, subprocess, sys, threading

root = pathlib.Path(__file__).resolve().parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
server = http.server.ThreadingHTTPServer(('localhost', 8000), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()

# Some older scripts only print their results, so their output is read as well as their exit code.
BAD = re.compile(r"^FAIL|(bad|failed|errors|page errors|solutions not passing): \[[^\]]", re.M)
failed = []
for test in sorted((root / 'tests').glob('*.py')):
    if test.name == 'all.py': continue
    try:
        r = subprocess.run([sys.executable, str(test)], cwd=root, capture_output=True, text=True, encoding='utf-8',
                           errors='replace', timeout=240, env={**__import__('os').environ, 'PYTHONIOENCODING': 'utf-8'})
        out, ok = r.stdout + r.stderr, r.returncode == 0 and not BAD.search(r.stdout)
    except subprocess.TimeoutExpired:
        out, ok = 'Timed out', False
    print('ok  ' if ok else 'FAIL', test.name, flush=True)
    if not ok:
        failed.append(test.name)
        print(out[-1500:])
server.shutdown()
print(f'{len(failed)} failed', failed if failed else '')
sys.exit(1 if failed else 0)
