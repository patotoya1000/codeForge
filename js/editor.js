// Swap this module to use CodeMirror later.
export function createEditor(host, value, onChange) {
  host.innerHTML = `<div class="editor"><pre aria-hidden="true"></pre><div class="editor-wrap"><div class="editor-highlight" aria-hidden="true"></div><textarea aria-label="JavaScript code" spellcheck="false" wrap="off"></textarea></div></div>`;
  const nums = host.querySelector('pre');
  const band = host.querySelector('.editor-highlight');
  const area = host.querySelector('textarea');
  let activeLine = 0;

  const number = () => {
    nums.textContent = area.value.split('\n').map((_, i) => i + 1).join('\n');
  };

  const syncHighlight = () => {
    if (!activeLine) { band.style.display = 'none'; return; }
    const style = getComputedStyle(area);
    const lh = parseFloat(style.lineHeight) || 22.4;
    const pad = parseFloat(style.paddingTop) || 8;
    const top = pad + (activeLine - 1) * lh - area.scrollTop;
    band.style.display = 'block';
    band.style.top = `${top}px`;
    band.style.height = `${lh}px`;
  };

  area.value = value;
  number();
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
        const lh = parseFloat(getComputedStyle(area).lineHeight) || 22.4;
        area.scrollTop = Math.max(0, (activeLine - 6) * lh);
        nums.scrollTop = area.scrollTop;
      }
      syncHighlight();
    },
    get value() { return area.value; },
    set value(v) { area.value = v; number(); syncHighlight(); },
  };
}
