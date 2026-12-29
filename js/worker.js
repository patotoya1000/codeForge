// Runs after acorn.js inside a disposable Worker, inside a sandboxed iframe.
(() => {
  const send = self.postMessage.bind(self);
  const OK = new Set(('Program VariableDeclaration VariableDeclarator Literal TemplateLiteral TemplateElement Identifier ' +
    'ConditionalExpression ExpressionStatement UnaryExpression UpdateExpression BinaryExpression LogicalExpression AssignmentExpression ' +
    'IfStatement ForStatement WhileStatement BreakStatement ContinueStatement BlockStatement EmptyStatement ' +
    'FunctionDeclaration ArrowFunctionExpression ReturnStatement CallExpression MemberExpression ' +
    'ArrayExpression ObjectExpression Property SpreadElement NewExpression ChainExpression ObjectPattern ArrayPattern RestElement TryStatement CatchClause ThrowStatement AwaitExpression ClassDeclaration ClassBody MethodDefinition FunctionExpression ThisExpression Super').split(' '));
  const OPS = new Set('! - + typeof ++ -- * / % === !== < > <= >= && || ?? = += -='.split(' '));
  const GLOBALS = new Set(['console', 'Math', 'Number', 'Map', 'Set', 'Error', 'Promise', 'setTimeout', 'fetch', 'undefined']);
  const BAD_PROPS = new Set(['constructor', '__proto__', 'prototype']);

  const fail = (node, what) => { throw Object.assign(new Error(`${what} is not supported yet (line ${node.loc.start.line}).`), { kind: 'unsupported' }); };

  function patternNames(p, out) {
    if (p.type === 'Identifier') out.add(p.name);
    else if (p.type === 'AssignmentPattern') patternNames(p.left, out);
    else if (p.type === 'RestElement') patternNames(p.argument, out);
    else if (p.type === 'ArrayPattern') p.elements.forEach(e => e && patternNames(e, out));
    else if (p.type === 'ObjectPattern') p.properties.forEach(q => patternNames(q.value ?? q.argument, out));
  }
  function declared(statements) {
    const out = new Set();
    for (const s of statements) {
      if (s.type === 'FunctionDeclaration' || s.type === 'ClassDeclaration') out.add(s.id.name);
      if (s.type === 'VariableDeclaration') s.declarations.forEach(d => patternNames(d.id, out));
    }
    return out;
  }

  const classes = new Set();
  function check(node, scope, parent, key) {
    if (node.type === 'AssignmentPattern') { check(node.right, scope, node, 'right'); return; }
    if (!OK.has(node.type)) fail(node, node.type);
    if (node.type === 'VariableDeclaration' && node.kind === 'var') fail(node, 'var');
    if (node.operator && !OPS.has(node.operator)) fail(node, `The operator ${node.operator}`);
    if (node.type === 'FunctionExpression' && parent.type !== 'MethodDefinition') fail(node, 'function expressions');
    if (node.type === 'ClassDeclaration') classes.add(node.id.name);
    if (node.type === 'MethodDefinition' && (node.static || node.computed || !['method', 'constructor'].includes(node.kind) || ['__proto__', 'prototype'].includes(node.key.name))) fail(node, 'This kind of class member');
    if (node.generator) fail(node, 'Generators');
    if (node.regex || node.bigint) fail(node, 'This kind of value');
    if (node.type === 'NewExpression' && !['Map', 'Set', 'Error', 'Promise'].includes(node.callee.name) && !classes.has(node.callee.name)) fail(node, 'new (except Map, Set, Error and Promise)');
    if (node.type === 'Property' && (node.kind !== 'init' || node.method)) fail(node, 'Methods, getters and setters');
    if (node.type === 'Property' && BAD_PROPS.has(node.key.name ?? node.key.value)) fail(node, 'That property name');
    if (node.type === 'MemberExpression') {
      const name = node.computed ? node.property.value : node.property.name;
      if (BAD_PROPS.has(name)) fail(node, `The property ${name}`);
    }
    if (node.type === 'Identifier') {
      if (node.name.startsWith('__')) fail(node, 'A name starting with __');
      const isName = (parent.type === 'MethodDefinition' && key === 'key') || (parent.type === 'MemberExpression' && key === 'property' && !parent.computed) ||
        (parent.type === 'Property' && key === 'key' && !parent.computed && !parent.shorthand);
      if (!isName && !scope.has(node.name) && !GLOBALS.has(node.name) && node.name in self) fail(node, `The name ${node.name}`);
      return;
    }
    let inner = scope;
    if (node.type === 'BlockStatement' || node.type === 'Program') inner = new Set([...scope, ...declared(node.body)]);
    if (node.type === 'ForStatement' && node.init?.type === 'VariableDeclaration') inner = new Set([...scope, ...declared([node.init])]);
    if (node.type === 'CatchClause' && node.param) { inner = new Set(scope); patternNames(node.param, inner); }
    if (node.params) { inner = new Set(scope); node.params.forEach(p => patternNames(p, inner)); }
    for (const [k, value] of Object.entries(node)) {
      for (const child of Array.isArray(value) ? value : [value]) {
        if (child && typeof child.type === 'string') check(child, inner, node, k);
      }
    }
  }

  function show(v, seen = new Set(), top = true, tag) {
    if (v instanceof Promise) return 'Promise';
    if (v instanceof Error) return `${v.name}: ${v.message}`;
    if (typeof v === 'string') return top ? v : `'${v.replace(/'/g, "\\'")}'`;
    if (typeof v === 'function') return `[Function ${v.name || 'anonymous'}]`;
    if (v === null || typeof v !== 'object') return String(v);
    if (seen.has(v)) return '[Circular]';
    if (seen.size > 4) return '[…]';
    seen.add(v);
    const id = tag && !top ? tag(v) : '';
    if (v instanceof Map || v instanceof Set) {
      const entries = [...v].slice(0, 50).map(x => v instanceof Map ? `${show(x[0], seen, false, tag)} => ${show(x[1], seen, false, tag)}` : show(x, seen, false, tag));
      seen.delete(v);
      return `${id}${v instanceof Map ? 'Map' : 'Set'}(${v.size}) {${entries.length ? ` ${entries.join(', ')} ` : ''}}`;
    }
    const list = Array.isArray(v);
    const items = list ? v.slice(0, 100).map(x => show(x, seen, false, tag))
      : Object.keys(v).slice(0, 100).map(k => `${k}: ${show(v[k], seen, false, tag)}`);
    seen.delete(v);
    return id + (!items.length ? (list ? '[]' : '{}') : list ? `[ ${items.join(', ')} ]` : `{ ${items.join(', ')} }`);
  }

  const ids = new WeakMap();
  let nextId = 0, count = 0, hiddenFrom = [];
  function describe(name, read) {
    let v;
    try { v = read(); } catch { return { name, value: 'not set yet', type: '-' }; }
    const type = v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;
    let ref;
    const idOf = o => { if (!ids.has(o)) ids.set(o, ++nextId); return ids.get(o); };
    if (v !== null && typeof v === 'object') ref = idOf(v);
    const text = show(v, new Set(), true, o => `#${idOf(o)} `);
    return { name, type, ref, value: (ref ? `#${ref} ` : '') + (typeof v === 'string' ? `'${text}'` : text).slice(0, 600) };
  }
  const plain = v => !Array.isArray(v) ? undefined : v.slice(0, 30).map(r => !r || typeof r !== 'object' ? { value: show(r) }
    : Object.fromEntries(Object.keys(r).slice(0, 12).map(k => [k, r[k] !== null && ['object', 'function'].includes(typeof r[k]) ? show(r[k]) : r[k]])));
  // Latest find() check, and where the code was, so the scanner can show each one as a step.
  let scan, here, cmp;
  function record(line, note, scopes) {
    here = { line, scopes };
    if (++count > 500) { if (count === 501) send({ type: 'limit' }); return; }
    const seen = new Set();
    const frames = [...scopes].reverse().map(([label, vars, locked = []]) => ({ label, vars: Object.entries(vars).map(([name, read]) => {
      if (seen.has(name)) return { name, value: 'hidden by an inner variable', type: '-' };
      seen.add(name);
      return { ...describe(name, read), locked: locked.includes(name) };
    }) })).reverse();
    const hidden = [...new Set(hiddenFrom.filter(([name]) => !seen.has(name)).map(([name, label]) => `${name} (belongs to ${label})`))];
    let stock;
    try { stock = plain(scopes[0][1].inventory?.()); } catch { /* not set yet */ }
    let out, idx;
    try { const v = scopes[0][1].output?.(); if (Array.isArray(v)) out = v.slice(0, 30).map(label); } catch { /* not set yet */ }
    // The loop counter, only for loops that are not inside a function.
    if (!scopes.some(([name]) => name.startsWith('Function'))) {
      try { const i = [...scopes].reverse().find(([, vars]) => vars.i)?.[1].i(); if (Number.isInteger(i)) idx = i; } catch { /* not set yet */ }
    }
    let shipped;
    try { shipped = plain(scopes[0][1].shipments?.()); } catch { /* not set yet */ }
    const queue = timers.map(t => t.at);
    const timerList = timers.map(t => ({ id: t.id, due: t.at, label: t.label }));
    const fetchList = fetches.map(f => ({ ...f }));
    const dom = page ? page.snapshot(lastAction) : undefined;
    if (line === 0 && waits && !note) { last = scopes; note = timers.length || !drained ? 'Main code done. Waiting tasks run next' : 'Finished'; }
    else if (line === 0 && waits) { last = scopes; }
    send({ type: 'step', step: { line, note, scan, queue, clock, timers: timerList, fetches: fetchList, dom, scopes: frames, hidden, stock, shipped, out, idx } });
  }
  // Timers run on a virtual clock: a long delay plays at once but keeps its order.
  const realTimeout = self.setTimeout.bind(self);
  const tick = () => new Promise(r => realTimeout(r, 0));
  const timers = [], fetches = [];
  let clock = 0, made = 0, rejected, page = null, lastAction = null;
  const later = (fn, delay = 0, label = '') => {
    if (typeof fn !== 'function') throw new TypeError('setTimeout needs a function.');
    if (++made > 100) throw new Error('Too many timers (more than 100).');
    timers.push({ at: clock + Math.max(0, Number(delay) || 0), id: made, fn, label });
    timers.sort((a, b) => a.at - b.at || a.id - b.id);
    return made;
  };
  // A practice server. Nothing leaves the browser.
  const PAGES = { '/fruits': ['Apple', 'Banana'], '/stock': { Apple: 4, Banana: 0 } };
  const fakeFetch = url => {
    const req = { id: fetches.length + 1, url: String(url), status: 'pending', ok: null };
    fetches.push(req);
    return new Promise((done, fail) => later(() => {
      if (url === '/offline') {
        req.status = 'ERR'; req.ok = false;
        if (last) record(0, `fetch(${url}) failed`, last);
        return fail(new TypeError('Failed to fetch'));
      }
      const found = Object.hasOwn(PAGES, url);
      req.status = found ? 200 : 404; req.ok = found;
      if (last) record(0, `fetch(${url}) -> ${req.status}`, last);
      done({ ok: found, status: req.status, json: () => Promise.resolve(found ? JSON.parse(JSON.stringify(PAGES[url])) : null) });
    }, 100, `fetch ${url}`));
  };
  self.addEventListener('unhandledrejection', e => { e.preventDefault(); rejected ??= { error: e.reason }; });
  // In-between values of the filter test now running: [start, end, shown value].
  const probes = [];
  const tracers = {
    __s: record,
    __v: (start, end, value) => {
      if (probes.length < 40) probes.push([start, end, typeof value === 'string' ? `"${value.slice(0, 20)}"` : show(value, new Set(), false).slice(0, 30)]);
      return value;
    },
    __eq: (leftText, a, op, rightText, b, key) => {
      const result = op === '===' ? a === b : a !== b;
      const value = v => typeof v === 'string' ? `"${v.slice(0, 20)}"` : show(v).slice(0, 20);
      cmp = { key, text: `${leftText} ${op} ${rightText}  →  ${value(a)} ${op} ${value(b)} ${result ? '✓' : '✗'}` };
      return result;
    },
    __c: (line, value, scopes) => { record(line, `Condition is ${Boolean(value)}`, scopes); return value; },
    __r: (line, value, scopes) => { record(line, `Returns ${show(value, new Set(), false).slice(0, 200)}`, scopes); return value; },
  };

  let quiet = 0, opCount = 0, waits = false, drained = false, last;
  const hush = fn => (...args) => { quiet++; try { return fn(...args); } finally { quiet--; } };
  const label = v => v && typeof v === 'object' && typeof v.name === 'string' && Object.keys(v).every(k => k === 'name' || k === 'damaged')
    ? v.name + (v.damaged ? ' (damaged)' : '') : show(v).slice(0, 80);
  let calls = 0;
  function watch(method) {
    const original = Array.prototype[method];
    Array.prototype[method] = function (fn, thisArg) {
      if (quiet || typeof fn !== 'function') return original.call(this, fn, thisArg);
      if (method === 'find') {
        const id = ++calls;
        return original.call(this, (x, i, a) => {
          cmp = undefined;
          const r = fn.call(thisArg, x, i, a);
          hush(() => {
            if (!here || typeof x?.id !== 'string') return;
            let target;
            try { target = [...here.scopes].reverse().find(([, v]) => v.id)?.[1].id(); } catch { /* not set yet */ }
            const before = scan?.call === id ? scan.checked : [];
            scan = { call: id, target: typeof target === 'string' ? target : undefined, checked: [...before, [x.id, Boolean(r), cmp]], done: Boolean(r) || i === a.length - 1 };
            record(here.line, `Checked ${x.id}: ${r ? 'match, stop here' : 'not this one'}`, here.scopes);
          })();
          return r;
        });
      }
      const rows = [];
      let total = 0;
      const call = ++calls, name = fn.name;
      const result = original.call(this, (x, i, a) => {
        const mark = probes.length;
        const r = fn.call(thisArg, x, i, a);
        const parts = probes.splice(mark);
        hush(() => { if (++total <= 30) { const row = { input: label(x), result: method === 'filter' ? Boolean(r) : label(r), ...(method === 'filter' && { parts }) }; rows.push(row); if (call <= 12) send({ type: 'item', call, method, name, ...row }); } })();
        return r;
      });
      if (++opCount <= 12) send({ type: 'op', op: { method, rows, total } });
      else if (opCount === 13) send({ type: 'op', op: null });
      return result;
    };
  }
  const report = hush((batch, output) => {
    const list = v => Array.isArray(v) ? v.slice(0, 30) : null;
    const made = list(output);
    send({ type: 'factory', result: {
      batch: list(batch)?.map(x => ({ text: label(x), inOutput: Boolean(made) && output.includes(x) })) ?? null,
      output: made?.map(label) ?? null,
      total: Array.isArray(output) ? output.length : 0,
    } });
  });

  // A practice screen. It is plain data, not a real page, and the "user" follows the lesson's script.
  function screen() {
    let items = 0;
    const element = tag => {
      let text = '';
      const on = {}, children = [];
      return Object.preventExtensions({
        get textContent() { return tag === 'ul' ? children.map(c => c.textContent).join(', ') : text; },
        set textContent(v) { text = String(v).slice(0, 200); if (tag === 'ul') children.length = 0; },
        value: '',
        addEventListener(type, fn) { (on[type] ??= []).push(fn); },
        append(child) { if (++items > 50) throw new Error('Too many items on the screen.'); children.push(child); },
        fire(type, event) { (on[type] ?? []).forEach(fn => fn(event)); return Boolean(on[type]); },
      });
    };
    const parts = { '#title': element('h1'), '#count': element('p'), '#list': element('ul'), '#fruit': element('input'), '#add': element('button'), '#form': element('form') };
    parts['#title'].textContent = 'Closed';
    parts['#count'].textContent = '0';
    const snapshot = action => ({
      title: parts['#title'].textContent,
      count: parts['#count'].textContent,
      list: parts['#list'].textContent ? parts['#list'].textContent.split(', ') : [],
      input: parts['#fruit'].value,
      action: action ? { ...action } : null,
    });
    return { parts, snapshot, document: Object.freeze({ querySelector: s => parts[s] ?? null, createElement: tag => element(String(tag)) }) };
  }

  self.onmessage = async ({ data: { code, trace, actions } }) => {
    self.onmessage = null;
    let lines = 0;
    const log = hush((...args) => {
      if (++lines > 200) throw new Error('Too much output (more than 200 lines).');
      send({ type: 'log', text: args.map(a => show(a)).join(' ').slice(0, 2000), kind: args.length === 1 ? typeof args[0] : 'string' });
    });
    try {
      const tree = acorn.parse(code, { ecmaVersion: 2022, locations: true });
      check(tree, new Set(), tree, '');
      // Async functions have their own constructor, which must be closed too.
      for (const proto of [Function.prototype, Object.getPrototypeOf(async () => {})]) Object.defineProperty(proto, 'constructor', { value: undefined });
      waits = /\b(async|setTimeout|fetch|Promise)\b|\.then\b/.test(code);
      let source = code, extra = {};
      if (trace) {
        const result = self.instrument(tree, code);
        source = result.source; hiddenFrom = result.all;
        extra = Object.fromEntries(Object.entries(tracers).map(([k, f]) => [k, hush(f)]));
      }
      extra.__f = report;
      Object.assign(extra, { setTimeout: later, fetch: fakeFetch });
      page = actions && screen();
      if (page) { extra.document = page.document; waits = true; }
      source += "\n;__f(typeof batch === 'undefined' ? undefined : batch, typeof output === 'undefined' ? undefined : output);";
      ['filter', 'map', 'forEach', 'find'].forEach(watch);
      new Function('console', ...Object.keys(extra), '"use strict";\n' + source)(Object.freeze({ log }), ...Object.values(extra));
      for (;;) {
        await tick(); await tick(); // promise callbacks run, then unhandled errors are reported
        if (rejected) throw rejected.error;
        const next = timers.shift();
        if (!next) break;
        clock = next.at;
        next.fn();
      }
      if (page) {
        for (const a of actions) {
          const target = page.parts[a.target];
          if (a.type === 'input') {
            target.value = a.value;
            lastAction = { type: 'input', target: a.target, value: a.value };
            if (trace && last) record(0, `User typed "${a.value}" into ${a.target}`, last);
            continue;
          }
          let stopped = false;
          lastAction = { type: a.type, target: a.target, heard: null, reloaded: false };
          const heard = target.fire(a.type, Object.freeze({ type: a.type, target, preventDefault() { stopped = true; } }));
          lastAction.heard = heard;
          lastAction.reloaded = a.type === 'submit' && !stopped;
          log(`User: ${a.type} on ${a.target}${heard ? '' : ' (nothing was listening)'}`);
          if (a.type === 'submit' && !stopped) log('The page reloaded and lost its changes. Call event.preventDefault().');
          if (trace && last) record(0, `User: ${a.type} on ${a.target}${heard ? '' : ' (no listener)'}`, last);
          await tick();
          if (rejected) throw rejected.error;
        }
        for (const id of ['#title', '#count', '#list']) log(`Screen ${id}: ${page.parts[id].textContent || '(empty)'}`);
      }
      lastAction = null;
      drained = true;
      if (last) record(0, 'Finished', last);
      send({ type: 'done' });
    } catch (e) {
      const kind = e?.kind ?? (e?.loc ? 'syntax' : 'runtime');
      send({ type: 'error', kind, text: e?.name && kind === 'runtime' ? `${e.name}: ${e.message}` : String(e?.message ?? `Uncaught ${show(e)}`) });
    }
  };
})();
