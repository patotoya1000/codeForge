// Bolt, the scripted floor supervisor. Speaks only from lesson content and what the run really did.
import { draw } from './pixel.js';

const names = list => list.join(' and ');

export function judgeSort(items) {
  const call = items.find(i => i.method === 'filter')?.call;
  if (!call) return 'No filter ran, so I had nothing to sort. Use .filter(...).';
  const list = items.filter(i => i.call === call);
  const bad = list.filter(i => i.result && i.input.includes('(damaged)')).map(i => i.input.split(' (')[0]);
  const lost = list.filter(i => !i.result && !i.input.includes('(damaged)')).map(i => i.input);
  const out = [];
  if (bad.length) out.push(`${names(bad)}: damaged, but sent to the accepted box.`);
  if (lost.length) out.push(`${names(lost)}: fine, but sent to the rejected box.`);
  return out.join(' ') || 'Clean shift: good fruit accepted, damaged fruit rejected.';
}

export function mountBolt(host, content, { line, replay }) {
  const box = document.createElement('div');
  box.className = 'bolt';
  box.innerHTML = `<button class="bolt-toggle" data-a="toggle" aria-expanded="false">Bolt</button><p class="who"><canvas class="bolt-avatar" width="24" height="24" aria-hidden="true"></canvas><span>Bolt, floor supervisor</span></p><p class="say" role="status"></p>
    <button data-a="hint">Hint</button><button data-a="line">What does this line do?</button>
    <button data-a="why">Why did it fail?</button><button data-a="again">Show me again</button>
    <button data-a="mute" aria-pressed="false">Mute</button>`;
  host.append(box);
  const avatar = box.querySelector('.bolt-avatar')?.getContext('2d');
  if (avatar) { avatar.imageSmoothingEnabled = false; draw(avatar, 'bolt', 0, 0, 3); }
  const say = text => { box.querySelector('.say').textContent = text; };
  let hint = 0, muted = false, last = null;
  const hello = () => say(content.hello ?? 'Welcome to your shift. filter is our inspector: true keeps a fruit. Press Play.');
  const toggle = box.querySelector('.bolt-toggle');
  const actions = {
    toggle() { toggle.setAttribute('aria-expanded', box.classList.toggle('open')); toggle.textContent = 'Bolt'; },
    hint() { say(`Hint ${Math.min(hint + 1, 3)} of 3: ${content.hints[Math.min(hint, 2)]}`); hint++; },
    line() { const text = line(); say(content.lines.find(([part]) => text.includes(part))?.[1] ?? 'Tap a line of code first, then ask me again.'); },
    why() { say(last ?? 'Press Play first, so I can watch your code work.'); },
    again() { say(replay() ? 'Watch the replay.' : 'Press Play first.'); },
    mute(button) { muted = !muted; button.setAttribute('aria-pressed', muted); button.textContent = muted ? 'Unmute' : 'Mute'; say(muted ? 'Muted. I will still report errors.' : 'I am back.'); },
  };
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) actions[b.dataset.a](b); });
  hello();
  return {
    report(items, error, verdict) {
      last = error ? `${error} The run stops at an error. Check that line's brackets and names.` : verdict || judgeSort(items);
      if (error || !muted) { say(last); if (!box.classList.contains('open')) toggle.textContent = 'Bolt •'; }
    },
    clear() { last = null; if (!muted) hello(); },
  };
}
