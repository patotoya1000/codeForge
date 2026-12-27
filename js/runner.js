export const TIME_LIMIT_MS = 2000;

const FRAME = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:">
<script>
onmessage = e => {
  if (e.source !== parent) return;
  const worker = new Worker(URL.createObjectURL(new Blob([e.data.source], { type: 'text/javascript' })));
  worker.onmessage = m => parent.postMessage(m.data, '*');
  worker.onerror = () => parent.postMessage({ type: 'error', kind: 'runtime', text: 'The run could not continue.' }, '*');
  worker.postMessage({ code: e.data.code, trace: e.data.trace, actions: e.data.actions });
};
<\/script>`;

let sourcePromise;
const loadSource = () => sourcePromise ??= Promise.all(['js/vendor/acorn.js', 'js/instrument.js', 'js/worker.js'].map(async url => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url);
  return res.text();
})).then(parts => parts.join('\n;\n')).catch(e => { sourcePromise = undefined; throw e; });

// Every run gets a new frame and worker, so nothing carries over.
export function run(code, onEvent, trace = false, actions) {
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.hidden = true;
  let over = false;
  let timer;
  const finish = event => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    removeEventListener('message', receive);
    frame.remove(); // also ends the worker
    if (event) onEvent(event);
  };
  const receive = e => {
    if (e.source !== frame.contentWindow) return;
    if (['log', 'step', 'limit', 'op', 'factory', 'item'].includes(e.data.type)) onEvent(e.data);
    else finish(e.data);
  };
  loadSource().then(source => {
    if (over) return;
    addEventListener('message', receive);
    frame.onload = () => {
      timer = setTimeout(() => finish({ type: 'error', kind: 'timeout', text: `Stopped after ${TIME_LIMIT_MS / 1000} seconds. Check your loop condition.` }), TIME_LIMIT_MS);
      frame.contentWindow.postMessage({ source, code, trace, actions }, '*');
    };
    frame.srcdoc = FRAME;
    document.body.append(frame);
  }).catch(() => finish({ type: 'error', kind: 'runtime', text: 'The code runner could not load.' }));
  return { stop: () => finish({ type: 'stopped' }), discard: () => finish() };
}
