// Async & Event Loop visual: Now Running lane, Virtual Clock, Waiting Queue (timers & fetch), and Printed Timeline.
export function paintAsyncView({ ctx, prepCanvas, W, steps, at, logs, ran, hits, textHost, make }) {
  const s = steps[at];
  const clock = s?.clock ?? 0;
  const timers = s?.timers ?? [];
  const fetches = s?.fetches ?? [];
  const scopes = s?.scopes ?? [];
  const shownLogs = logs.filter(l => l.at <= at);
  const waitCount = Math.max(1, timers.length + fetches.length);
  const logRows = Math.min(4, Math.max(1, shownLogs.length));
  const queueH = Math.max(118, 30 + waitCount * 36);
  const totalH = 38 + queueH + 26 + logRows * 16 + 10;

  prepCanvas(W, totalH);
  hits.length = 0;

  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const say = (t, x, y, c = '#fff', size = 10, align = 'left') => {
    ctx.fillStyle = c;
    ctx.font = `bold ${size}px monospace`;
    ctx.textAlign = align;
    ctx.fillText(String(t), Math.round(x), Math.round(y));
    ctx.textAlign = 'left';
  };
  const clip = (t, max) => String(t).length > max ? `${String(t).slice(0, max - 1)}…` : String(t);

  box('#14202b', 0, 0, W, totalH);

  // Header bar + Virtual Clock
  box('#1d2b35', 0, 0, W, 30);
  say('EVENT LOOP & WAITING AREA', 10, 19, '#cfe0ee', 10);
  box('#2b3a48', 252, 5, 100, 20);
  box(clock > 0 ? '#ffd62e' : '#5b7083', 252, 5, 4, 20);
  say(`Clock: ${clock} ms`, 304, 19, clock > 0 ? '#ffd62e' : '#9fb3c8', 10, 'center');
  hits.push({ x: 252, y: 5, text: `Virtual clock: ${clock} ms` });

  // Left lane: Now Running
  const topY = 38;
  box('#1d2b35', 6, topY, 168, queueH);
  box('#38bdf8', 6, topY, 168, 3);
  say('NOW RUNNING', 14, topY + 18, '#7dd3fc', 9);

  if (!s) {
    say('Press Play to run', 14, topY + 42, '#9fb3c8', 10);
  } else {
    const activeFrame = scopes.at(-1)?.label ?? 'Global';
    const srcLine = s.line ? (ran.split('\n')[s.line - 1] ?? '').trim() : '';
    const waiting = s.line === 0 && timers.length > 0;
    const finished = s.line === 0 && !timers.length && at === steps.length - 1;
    say(clip(waiting ? 'Waiting for queue…' : finished ? 'All tasks done' : activeFrame, 21), 14, topY + 38, waiting ? '#ffd62e' : finished ? '#3dd68c' : '#fff', 11);
    if (srcLine) say(clip(srcLine, 24), 14, topY + 56, '#9fb3c8', 9);
    else if (s.note) say(clip(s.note, 24), 14, topY + 56, '#9fb3c8', 9);

    // Show Promise / local values in scope
    const interesting = scopes.flatMap(f => f.vars).filter(v => v.value !== 'not set yet' && v.type !== 'function').slice(0, 3);
    interesting.forEach((v, i) => {
      const py = topY + 68 + i * 16;
      const isPromise = v.value === 'Promise';
      say(clip(`${v.name}: ${v.value}`, 24), 14, py, isPromise ? '#fbbf24' : '#cfe0ee', 9);
    });
    hits.push({ x: 6, y: topY, text: `Running: ${activeFrame}${srcLine ? ` (${srcLine})` : ''}` });
  }

  // Right lane: Waiting Queue (Timers + Fetch)
  box('#1d2b35', 182, topY, 172, queueH);
  box('#ffd62e', 182, topY, 172, 3);
  say(`WAITING QUEUE (${timers.length + fetches.filter(f => f.status === 'pending').length})`, 190, topY + 18, '#ffd62e', 9);

  let wy = topY + 28;
  for (const t of timers.slice(0, 4)) {
    const rem = Math.max(0, t.due - clock);
    box('#2b3a48', 188, wy, 160, 30);
    box('#f59e0b', 188, wy, 4, 30);
    say(clip(t.label || `Timer #${t.id}`, 18), 196, wy + 12, '#fff', 9);
    say(`due ${t.due} ms (${rem} left)`, 196, wy + 25, '#fde68a', 9);
    hits.push({ x: 188, y: wy, text: `${t.label || `Timer #${t.id}`}: due at ${t.due} ms` });
    wy += 35;
  }

  for (const f of fetches.slice(0, 4)) {
    const color = f.status === 'pending' ? '#f59e0b' : f.ok ? '#3dd68c' : '#ff6b63';
    box('#2b3a48', 188, wy, 160, 30);
    box(color, 188, wy, 4, 30);
    say(clip(`GET ${f.url}`, 20), 196, wy + 12, '#fff', 9);
    say(f.status === 'pending' ? 'waiting (100 ms)' : `status: ${f.status}`, 196, wy + 25, color, 9);
    hits.push({ x: 188, y: wy, text: `fetch ${f.url}: ${f.status}` });
    wy += 35;
  }

  if (!timers.length && !fetches.length) {
    say('Nothing waiting', 192, topY + 46, '#9fb3c8', 10);
  }

  // Bottom strip: Printed Timeline
  const logY = topY + queueH + 8;
  box('#1d2b35', 6, logY, W - 12, 20 + logRows * 16);
  say('OUTPUT ORDER', 14, logY + 14, '#9fb3c8', 9);
  const recent = shownLogs.slice(-4);
  if (!recent.length) {
    say('No output printed yet', 14, logY + 30, '#9fb3c8', 9);
  } else {
    recent.forEach((l, i) => {
      const t = steps[Math.min(l.at, Math.max(0, steps.length - 1))]?.clock ?? clock;
      say(clip(`@${t}ms  ${l.text}`, 46), 14, logY + 30 + i * 16, l.cls === 'failed' ? '#ff6b63' : '#3dd68c', 9);
    });
  }

  // Accessible text mirror
  const lines = [
    `Clock: ${clock} ms`,
    `Running: ${s ? (scopes.at(-1)?.label ?? 'Global') : 'not started'}`,
    `Waiting timers: ${timers.length ? timers.map(t => `${t.label || `#${t.id}`} at ${t.due} ms`).join(', ') : 'none'}`,
    ...(fetches.length ? [`Requests: ${fetches.map(f => `${f.url} (${f.status})`).join(', ')}`] : []),
    `Printed: ${shownLogs.map(l => l.text).join(', ') || 'none'}`,
  ];
  textHost.replaceChildren(...lines.map(t => make('li', t)));
}
