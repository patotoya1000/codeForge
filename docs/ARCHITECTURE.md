# Execution architecture (Phase 2)
Each Run: hidden iframe (sandbox="allow-scripts", separate opaque origin, CSP default-src 'none') -> new Worker -> Acorn parses -> allow-list check -> code runs -> messages return to the page -> iframe removed (ends the worker).

- Isolation: learner code has no access to the app's page or storage.
- The allow-list keeps learners inside the taught subset. It is not the security boundary.
- Time limit 2 s, Stop button, 200 log lines, 2000 characters per line.

## Known security limitations
- Not a full sandbox. No memory limit: huge allocations can slow or crash the tab.
- Built-in methods on values (for example sort, join, repeat) are not individually restricted.
- Do not treat browser results as trusted in a later multi-user version.
- Tested in headless Chromium only.
