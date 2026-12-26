// Swap this module to use CodeMirror later.
export function createEditor(host, value, onChange) {
  host.innerHTML = '<div class="editor"><pre aria-hidden="true"></pre><textarea aria-label="JavaScript code" spellcheck="false" wrap="off"></textarea></div>';
  const nums = host.querySelector('pre');
  const area = host.querySelector('textarea');
  const number = () => { nums.textContent = area.value.split('\n').map((_, i) => i + 1).join('\n'); };
  area.value = value;
  number();
  area.addEventListener('input', () => { number(); onChange(); });
  area.addEventListener('scroll', () => { nums.scrollTop = area.scrollTop; });
  return {
    mark(line) {
      if (!line) { area.style.background = ''; return; }
      const lh = parseFloat(getComputedStyle(area).lineHeight), pad = parseFloat(getComputedStyle(area).paddingTop);
      area.scrollTop = Math.max(0, (line - 6) * lh);
      nums.scrollTop = area.scrollTop;
      const top = pad + (line - 1) * lh - area.scrollTop;
      area.style.background = `linear-gradient(transparent ${top}px, rgba(242,183,5,.35) ${top}px ${top + lh}px, transparent ${top + lh}px) var(--panel)`;
    },
    get value() { return area.value; },
    set value(v) { area.value = v; number(); },
  };
}
