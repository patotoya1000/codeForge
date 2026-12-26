// Runs after acorn.js inside a disposable Worker, inside a sandboxed iframe.
(() => {
  const send = self.postMessage.bind(self);
  const OK = new Set(('Program VariableDeclaration VariableDeclarator Literal TemplateLiteral TemplateElement Identifier ' +
    'ExpressionStatement UnaryExpression UpdateExpression BinaryExpression LogicalExpression AssignmentExpression ' +
    'IfStatement ForStatement WhileStatement BreakStatement ContinueStatement BlockStatement EmptyStatement ' +
    'FunctionDeclaration ArrowFunctionExpression ReturnStatement CallExpression MemberExpression ' +
    'ArrayExpression ObjectExpression Property SpreadElement').split(' '));
  const OPS = new Set('! - + typeof ++ -- * / % === !== < > <= >= && || = += -='.split(' '));
  const GLOBALS = new Set(['console', 'Math', 'Number', 'undefined']);
  const BAD_PROPS = new Set(['constructor', '__proto__', 'prototype']);

  const fail = (node, what) => { throw Object.assign(new Error(`${what} is not supported yet (line ${node.loc.start.line}).`), { kind: 'unsupported' }); };

  function patternNames(p, out) { if (p.type === 'Identifier') out.add(p.name); else if (p.type === 'AssignmentPattern') patternNames(p.left, out); else fail(p, 'Destructuring'); }
  function declared(statements) {
    const out = new Set();
    for (const s of statements) {
      if (s.type === 'FunctionDeclaration') out.add(s.id.name);
      if (s.type === 'VariableDeclaration') s.declarations.forEach(d => patternNames(d.id, out));
    }
    return out;
  }

  function check(node, scope, parent, key) {
    if (node.type === 'AssignmentPattern') { check(node.right, scope, node, 'right'); return; }
    if (!OK.has(node.type)) fail(node, node.type);
    if (node.type === 'VariableDeclaration' && node.kind === 'var') fail(node, 'var');
    if (node.operator && !OPS.has(node.operator)) fail(node, `The operator ${node.operator}`);
    if (node.async || node.generator) fail(node, 'async and generators');
    if (node.regex || node.bigint) fail(node, 'This kind of value');
    if (node.type === 'SpreadElement' && parent.type !== 'ObjectExpression') fail(node, 'Spread outside an object');
    if (node.type === 'Property' && (node.kind !== 'init' || node.method)) fail(node, 'Methods, getters and setters');
    if (node.type === 'Property' && BAD_PROPS.has(node.key.name ?? node.key.value)) fail(node, 'That property name');
    if (node.type === 'MemberExpression') {
      const name = node.computed ? node.property.value : node.property.name;
      if (BAD_PROPS.has(name)) fail(node, `The property ${name}`);
    }
    if (node.type === 'Identifier') {
      const isName = (parent.type === 'MemberExpression' && key === 'property' && !parent.computed) ||
        (parent.type === 'Property' && key === 'key' && !parent.computed && !parent.shorthand);
      if (!isName && !scope.has(node.name) && !GLOBALS.has(node.name) && node.name in self) fail(node, `The name ${node.name}`);
      return;
    }
    let inner = scope;
    if (node.type === 'BlockStatement' || node.type === 'Program') inner = new Set([...scope, ...declared(node.body)]);
    if (node.type === 'ForStatement' && node.init?.type === 'VariableDeclaration') inner = new Set([...scope, ...declared([node.init])]);
    if (node.params) { inner = new Set(scope); node.params.forEach(p => patternNames(p, inner)); }
    for (const [k, value] of Object.entries(node)) {
      for (const child of Array.isArray(value) ? value : [value]) {
        if (child && typeof child.type === 'string') check(child, inner, node, k);
      }
    }
  }

  function show(v, seen = new Set(), top = true) {
    if (typeof v === 'string') return top ? v : `'${v.replace(/'/g, "\\'")}'`;
    if (typeof v === 'function') return `[Function ${v.name || 'anonymous'}]`;
    if (v === null || typeof v !== 'object') return String(v);
    if (seen.has(v)) return '[Circular]';
    if (seen.size > 4) return '[…]';
    seen.add(v);
    const list = Array.isArray(v);
    const items = list ? v.slice(0, 100).map(x => show(x, seen, false))
      : Object.keys(v).slice(0, 100).map(k => `${k}: ${show(v[k], seen, false)}`);
    seen.delete(v);
    if (!items.length) return list ? '[]' : '{}';
    return list ? `[ ${items.join(', ')} ]` : `{ ${items.join(', ')} }`;
  }

  self.onmessage = ({ data: code }) => {
    self.onmessage = null;
    let lines = 0;
    const log = (...args) => {
      if (++lines > 200) throw new Error('Too much output (more than 200 lines).');
      send({ type: 'log', text: args.map(a => show(a)).join(' ').slice(0, 2000) });
    };
    try {
      const tree = acorn.parse(code, { ecmaVersion: 2022, locations: true });
      check(tree, new Set(), tree, '');
      Object.defineProperty(Function.prototype, 'constructor', { value: undefined });
      new Function('console', '"use strict";\n' + code)(Object.freeze({ log }));
      send({ type: 'done' });
    } catch (e) {
      const kind = e.kind ?? (e.loc ? 'syntax' : 'runtime');
      send({ type: 'error', kind, text: e?.name && kind === 'runtime' ? `${e.name}: ${e.message}` : String(e.message) });
    }
  };
})();
