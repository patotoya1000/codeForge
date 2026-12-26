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
    get value() { return area.value; },
    set value(v) { area.value = v; number(); },
  };
}
