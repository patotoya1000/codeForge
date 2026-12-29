// Shared farm drawing pieces, in the Label the Crate style. Any farm lesson scene can import these.
import { draw } from './pixel.js';

export const between = (p, from, to) => Math.min(1, Math.max(0, (p - from) / (to - from)));
export const mix = (a, b, k) => Math.round(a + (b - a) * k);

export function farmKit(ctx, W) {
  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const say = (t, x, y, c = '#fff', size = 12, max = 12) => {
    const s = String(t);
    ctx.fillStyle = c; ctx.font = `bold ${size}px monospace`;
    ctx.fillText(s.length > max ? `${s.slice(0, max - 1)}…` : s, x, y);
  };
  const field = () => { box('#1b3147', 0, 0, W, 216); box('#4d7a3f', 0, 204, W, 5); box('#5b4330', 0, 209, W, 7); };

  // Variable card, top right: name and const/let, then the value box.
  const card = (y, name, value, locked, { flash = false, bad = false } = {}) => {
    box('#5b7083', W - 182, y, 62, 34); box('#8fa3ad', W - 120, y + 16, 8, 3);
    box(bad ? '#ff5a52' : flash ? '#ffd62e' : '#b9854b', W - 112, y, 108, 34);
    box('#2b3a48', W - 108, y + 4, 100, 26);
    say(name, W - 178, y + 15); say(locked ? 'const' : 'let', W - 178, y + 29, '#cfe0ee', 10);
    say(value, W - 102, y + 22, '#fff', 13);
    if (locked) { const c = bad ? '#ff5a52' : '#ffd62e'; box(c, W - 22, y + 8, 6, 3); box(c, W - 24, y + 10, 2, 6); box(c, W - 16, y + 10, 2, 6); box(c, W - 26, y + 15, 14, 11); }
  };

  // Crate with up to 8 fruits heaped on it.
  const crate = (left, heap, kind = 'apple', width = 96) => {
    const cols = width >= 96 ? 4 : 2;
    for (let i = 0; i < Math.min(heap, 8); i++) draw(ctx, kind, left + 4 + (i % cols) * 23, 146 - Math.floor(i / cols) * 18, 3);
    box('#b9854b', left, 166, width, 38);
    [176, 188].forEach(y => box('#7a5530', left, y, width, 3));
    box('#7a5530', left, 166, 4, 38); box('#7a5530', left + width - 4, 166, 4, 38);
  };

  // Exact count painted on the front of a crate.
  const plaque = (left, text, flash = false, width = 96) => {
    const w = Math.max(34, String(text).length * 10 + 14), x = left + Math.round((width - w) / 2);
    box(flash ? '#ffd62e' : '#7a5530', x - 2, 171, w + 4, 22);
    box('#2b3a48', x, 173, w, 18);
    ctx.fillStyle = flash ? '#ffd62e' : '#fff'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center';
    ctx.fillText(String(text), left + width / 2, 187);
    ctx.textAlign = 'left';
  };

  // Side-view farmer: two leg frames while walking, arms forward while carrying.
  const farmer = (x, { right = true, walking = false, carry = 0, kind = 'apple', reach = false } = {}) => {
    const stride = walking ? (Math.floor(x / 9) % 2 ? 6 : -6) : 0, bob = walking && stride > 0 ? 2 : 0;
    const part = (c, dx, y, w, h) => box(c, right ? x + dx : x + 34 - dx - w, y - bob, w, h);
    part('#5b7083', 9 - stride, 180, 8, 22); part('#1d2b34', 9 - stride, 200, 11, 4 + bob);
    part('#8fa3ad', 17 + stride, 180, 8, 22); part('#1d2b34', 17 + stride, 200, 11, 4 + bob);
    part('#3f9b4b', 8, 150, 20, 32);
    part('#e8b07a', 10, 132, 17, 18); part('#1d2b34', 22, 138, 3, 3);
    part('#d9a95b', 3, 128, 32, 6); part('#b9854b', 10, 117, 18, 11);
    if (carry) {
      part('#e8b07a', 18, 158, 20, 7);
      const stackX = right ? x + 28 : x - 16;
      for (let i = 0; i < Math.min(carry, 3); i++) draw(ctx, kind, stackX, 140 - bob - i * 16, 3);
      if (carry > 3) say(`×${carry}`, right ? stackX + 26 : stackX - 24, 124 - bob, '#ffd62e', 12);
      part('#b9854b', 28, 164, 22, 10);
    } else if (reach) part('#e8b07a', 22, 158, 18, 7);
    else part('#e8b07a', 15 - stride / 2, 156, 7, 20);
  };

  // Action badge, top left.
  const badge = (color, text) => { box(color, 8, 8, 134, 28); say(text, 16, 27, '#fff', 14, 15); };

  return { box, say, field, card, crate, plaque, farmer, badge };
}
