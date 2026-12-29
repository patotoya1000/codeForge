// Swap this module to use CodeMirror later.
export function createEditor(host, value, onChange) {
  host.innerHTML = `<div class="editor"><pre aria-hidden="true"></pre><div class="editor-wrap"><div class="editor-highlight" aria-hidden="true"></div><textarea aria-label="JavaScript code" spellcheck="false"></textarea></div></div>`;
  const nums = host.querySelector('pre');
  const band = host.querySelector('.editor-highlight');
  const area = host.querySelector('textarea');
  let activeLine = 0;

  // Long lines wrap, so each line number takes the height its line really uses.
  const mirror = document.createElement('div');
  mirror.className = 'editor-mirror';
  mirror.setAttribute('aria-hidden', 'true');
  host.querySelector('.editor-wrap').append(mirror);
  const number = () => {
    mirror.style.width = `${area.clientWidth}px`;
    mirror.replaceChildren(...area.value.split('\n').map(t => Object.assign(document.createElement('div'), { textContent: t || ' ' })));
    nums.replaceChildren(...[...mirror.children].map((line, i) => {
      const n = Object.assign(document.createElement('div'), { textContent: i + 1 });
      if (line.offsetHeight) n.style.height = `${line.offsetHeight}px`;
      return n;
    }));
    nums.scrollTop = area.scrollTop;
  };

  const syncHighlight = () => {
    if (!activeLine) { band.style.display = 'none'; return; }
    const style = getComputedStyle(area);
    const lh = parseFloat(style.lineHeight) || 22.4;
    const pad = parseFloat(style.paddingTop) || 8;
    const row = mirror.children[activeLine - 1];
    const top = (row?.offsetHeight ? row.offsetTop : pad + (activeLine - 1) * lh) - area.scrollTop;
    band.style.display = 'block';
    band.style.top = `${top}px`;
    band.style.height = `${row?.offsetHeight || lh}px`;
  };

  area.value = value;
  number();
  new ResizeObserver(() => { number(); syncHighlight(); }).observe(area);
  area.addEventListener('input', () => { number(); onChange(); });
  area.addEventListener('scroll', () => { nums.scrollTop = area.scrollTop; syncHighlight(); });
  area.addEventListener('keydown', e => {
    if (e.key === 'Escape') { area.blur(); return; }
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const start = area.selectionStart, end = area.selectionEnd, v = area.value;
    if (e.shiftKey) {
      const lineStart = v.lastIndexOf('\n', start - 1) + 1;
      if (v.slice(lineStart, lineStart + 2) === '  ') {
        area.value = v.slice(0, lineStart) + v.slice(lineStart + 2);
        area.selectionStart = Math.max(lineStart, start - 2);
        area.selectionEnd = Math.max(lineStart, end - 2);
        number(); onChange();
      }
      return;
    }
    area.value = `${v.slice(0, start)}  ${v.slice(end)}`;
    area.selectionStart = area.selectionEnd = start + 2;
    number(); onChange();
  });

  return {
    get line() { return activeLine; },
    mark(line) {
      activeLine = line || 0;
      if (activeLine) {
        area.scrollTop = mirror.children[Math.max(0, activeLine - 6)]?.offsetTop ?? 0;
        nums.scrollTop = area.scrollTop;
      }
      syncHighlight();
    },
    get value() { return area.value; },
    set value(v) { area.value = v; number(); syncHighlight(); },
  };
}
