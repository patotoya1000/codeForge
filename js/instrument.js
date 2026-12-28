// Rewrites already-validated code so one execution records its own steps.
self.instrument = (tree, code) => {
  const bound = p => !p ? [] : p.type === 'Identifier' ? [p.name] : p.type === 'AssignmentPattern' ? bound(p.left)
    : p.type === 'RestElement' ? bound(p.argument) : p.type === 'ArrayPattern' ? p.elements.flatMap(bound)
    : p.properties.flatMap(q => bound(q.value ?? q.argument));
  const names = list => list.flatMap(s => s.type === 'FunctionDeclaration' || s.type === 'ClassDeclaration' ? [s.id.name]
    : s?.type === 'VariableDeclaration' ? s.declarations.flatMap(d => bound(d.id)) : []);
  // Names declared with const, so a visual can show them as locked.
  const consts = list => list.flatMap(s => s?.type === 'VariableDeclaration' && s.kind === 'const' ? s.declarations.flatMap(d => bound(d.id)) : []);
  const all = [];
  const frame = (label, vars, locked = []) => { vars.forEach(v => all.push([v, label])); return { label, vars, locked }; };
  const scope = chain => '[' + chain.map(f => `[${JSON.stringify(f.label)},{${f.vars.map(v => `${v}:()=>${v}`).join(',')}},${JSON.stringify(f.locked)}]`).join(',') + ']';
  const line = n => n.loc.start.line;
  const step = (n, chain, note = '') => `__s(${line(n)},${JSON.stringify(note)},${scope(chain)});`;
  const statements = (list, chain) => list.map(s =>
    (s.type === 'FunctionDeclaration' ? '' : step(s, chain)) + rw(s, chain, s) + '\n;').join('');
  const body = (s, chain) => s.type === 'BlockStatement' ? rw(s, chain) : `{${statements([s], chain)}}`;
  const test = (n, chain) => `__c(${line(n)},(${rw(n, chain)}),${scope(chain)})`;

  function splice(node, chain) {
    const kids = Object.values(node).flat().filter(k => k && typeof k.type === 'string').sort((a, b) => a.start - b.start);
    let out = '', at = node.start;
    for (const k of kids) {
      if (k.start < at) continue;
      out += code.slice(at, k.start) + rw(k, chain, node);
      at = k.end;
    }
    return out + code.slice(at, node.end);
  }

  // Predicates given to .filter() report their in-between values, so a scene can show how each answer was reached.
  const predicates = new Set(), passed = new Set(), functions = [];
  (function find(n) {
    if (n.type === 'CallExpression' && n.callee.property?.name === 'filter' && n.arguments[0]) {
      const a = n.arguments[0];
      if (a.type === 'Identifier') passed.add(a.name); else predicates.add(a);
    }
    if (n.type === 'FunctionDeclaration') functions.push(n);
    if (n.type === 'VariableDeclarator' && n.init?.type === 'ArrowFunctionExpression') functions.push({ ...n, node: n.init });
    Object.values(n).flat().forEach(k => k && typeof k.type === 'string' && find(k));
  })(tree);
  functions.forEach(x => passed.has(x.id.name) && predicates.add(x.node ?? x));
  let probing = false;

  const wanted = (n, parent) => {
    if (['BinaryExpression', 'LogicalExpression', 'ConditionalExpression', 'CallExpression', 'ChainExpression'].includes(n.type)) return true;
    if (n.type === 'UnaryExpression') return n.operator !== 'delete';
    // A method being called and a place being written to must stay as they are.
    if (n.type === 'MemberExpression') return !(parent?.type === 'CallExpression' && parent.callee === n)
      && !(parent?.type === 'AssignmentExpression' && parent.left === n) && parent?.type !== 'UpdateExpression';
    return n.type === 'Identifier' && ['BinaryExpression', 'LogicalExpression', 'UnaryExpression'].includes(parent?.type) && parent.operator !== 'typeof';
  };

  function rw(n, chain, parent) {
    const was = probing;
    // Inside an optional chain nothing is wrapped, or the short cut would be lost.
    const probe = probing && wanted(n, parent);
    if (n.type === 'ChainExpression') probing = false;
    else if (n.type === 'FunctionDeclaration' || n.type === 'ArrowFunctionExpression') probing = predicates.has(n);
    const out = plain(n, chain, parent);
    probing = was;
    return probe ? `__v(${n.start},${n.end},(${out}))` : out;
  }

  function plain(n, chain, parent) {
    switch (n.type) {
      case 'BlockStatement': {
        const vars = names(n.body);
        const inner = vars.length ? [...chain, frame(`Block (line ${line(n)})`, vars, consts(n.body))] : chain;
        return `{${statements(n.body, inner)}}`;
      }
      case 'BinaryExpression': {
        // Report "item.key === value" with the real values, for the comparison line.
        const member = [n.left, n.right].find(x => x.type === 'MemberExpression' && !x.computed);
        if (!member || !['===', '!=='].includes(n.operator)) return splice(n, chain);
        const text = x => JSON.stringify(code.slice(x.start, x.end));
        return `__eq(${text(n.left)},(${rw(n.left, chain, n)}),"${n.operator}",${text(n.right)},(${rw(n.right, chain, n)}),${JSON.stringify(member.property.name)})`;
      }
      case 'IfStatement':
        return `if(${test(n.test, chain)})${body(n.consequent, chain)}` + (n.alternate ? `else ${body(n.alternate, chain)}` : '');
      case 'WhileStatement':
        return `while(${test(n.test, chain)})${body(n.body, chain)}`;
      case 'ForStatement': {
        const vars = n.init ? names([n.init]) : [];
        const inner = vars.length ? [...chain, frame(`Loop (line ${line(n)})`, vars, consts([n.init]))] : chain;
        const part = x => x ? rw(x, inner) : '';
        return `for(${part(n.init)};${n.test ? test(n.test, inner) : ''};${part(n.update)})${body(n.body, inner)}`;
      }
      case 'FunctionDeclaration':
      case 'ArrowFunctionExpression': {
        const name = n.id?.name ?? (parent?.type === 'VariableDeclarator' ? parent.id.name : `arrow on line ${line(n)}`);
        const block = n.body.type === 'BlockStatement';
        const params = n.params.flatMap(bound);
        const inner = [...chain, frame(`Function ${name}`, [...params, ...(block ? names(n.body.body) : [])], block ? consts(n.body.body) : [])];
        const enter = step(n, inner, `Called ${name}`);
        const content = block
          ? `{${enter}${statements(n.body.body, inner)}__r(${n.body.loc.end.line},undefined,${scope(inner)});}`
          : `(${enter.slice(0, -1)},__r(${line(n.body)},(${rw(n.body, inner, n)}),${scope(inner)}))`;
        return code.slice(n.start, n.body.start) + content + code.slice(n.body.end, n.end);
      }
      case 'MethodDefinition': {
        const fn = n.value;
        const inner = [...chain, frame(`Method ${n.key.name}`, [...fn.params.flatMap(bound), ...names(fn.body.body)], consts(fn.body.body))];
        return `${code.slice(n.start, fn.body.start)}{${step(n, inner, `Called ${n.key.name}`)}${statements(fn.body.body, inner)}}`;
      }
      case 'CatchClause': {
        const params = n.param ? bound(n.param) : [];
        const inner = [...chain, frame(`Catch (line ${line(n)})`, [...params, ...names(n.body.body)], consts(n.body.body))];
        return `${code.slice(n.start, n.body.start)}{${step(n, inner, 'Caught an error')}${statements(n.body.body, inner)}}`;
      }
      case 'ReturnStatement':
        return `return __r(${line(n)},(${n.argument ? rw(n.argument, chain, n) : 'undefined'}),${scope(chain)});`;
      default:
        return splice(n, chain);
    }
  }

  const global = [frame('Global', names(tree.body), consts(tree.body))];
  const source = statements(tree.body, global) + `__s(0,"Finished",${scope(global)});`;
  return { source, all };
};
