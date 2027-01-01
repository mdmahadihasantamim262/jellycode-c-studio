/* JellyCode C Studio — a small original C interpreter written in plain JS.
   Built for Structured Programming course practice. No external libraries.
   API: runC(source, stdinText) -> { output, exitCode, error:{line,message}|null }
*/
(function (global) {
'use strict';

class CError extends Error {
  constructor(message, line) { super(message); this.line = line || 0; this.isCError = true; }
}
class ReturnSignal { constructor(value) { this.value = value; } }
class BreakSignal {}
class ContinueSignal {}
class ExitSignal { constructor(code) { this.code = code; } }

/* ---------------- Lexer ---------------- */
const KEYWORDS = new Set(['int','float','double','char','void','long','short','unsigned','signed',
  'if','else','for','while','do','switch','case','default','break','continue','return','struct',
  'typedef','sizeof','const','static','extern','enum','union','goto','volatile','register','auto','inline','restrict','_Bool','bool']);

function preprocess(src) {
  const defines = new Map(); // name -> token text (object-like) or {params, body}
  const lines = src.split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    const m = line.match(/^\s*#\s*([A-Za-z_]+)\s*(.*)$/);
    if (m) {
      const dir = m[1], rest = m[2] || '';
      if (dir === 'define') {
        const dm = rest.match(/^([A-Za-z_]\w*)(\(([^)]*)\))?\s*(.*)$/);
        if (dm) {
          if (dm[2] !== undefined && rest[dm[1].length] === '(') {
            defines.set(dm[1], { params: dm[3].split(',').map(s => s.trim()).filter(Boolean), body: dm[4] || '' });
          } else {
            defines.set(dm[1], { params: null, body: (dm[4] !== undefined && dm[2] === undefined ? dm[4] : rest.slice(dm[1].length)).trim() });
          }
        }
      }
      // #include and everything else: ignored (all library functions are built in)
      out.push('');
    } else out.push(line);
  }
  return { code: out.join('\n'), defines };
}

function lex(src, defines) {
  const toks = [];
  let i = 0, line = 1;
  const n = src.length;
  function err(msg) { throw new CError(msg, line); }
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v') { i++; continue; }
    if (c === '/' && src[i+1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i+1] === '*') {
      const startLine = line; i += 2; let closed = false;
      while (i < n) { if (src[i] === '\n') line++; if (src[i] === '*' && src[i+1] === '/') { i += 2; closed = true; break; } i++; }
      if (!closed) throw new CError('Comment /* ... */ is not closed. / কমেন্ট বন্ধ করা হয়নি।', startLine);
      continue;
    }
    if (c === '"') {
      let j = i + 1, s = '';
      while (j < n && src[j] !== '"') {
        if (src[j] === '\n') err('String is not closed with " on this line. / এই লাইনে স্ট্রিং " দিয়ে বন্ধ হয়নি।');
        if (src[j] === '\\') { const r = readEscape(src, j); s += r.ch; j = r.next; }
        else { s += src[j]; j++; }
      }
      if (j >= n) err('String is not closed with ". / স্ট্রিং " দিয়ে বন্ধ হয়নি।');
      toks.push({ t: 'str', v: s, line }); i = j + 1; continue;
    }
    if (c === "'") {
      let j = i + 1, s = '';
      while (j < n && src[j] !== "'") {
        if (src[j] === '\n') err("Character '...' is not closed on this line.");
        if (src[j] === '\\') { const r = readEscape(src, j); s += r.ch; j = r.next; }
        else { s += src[j]; j++; }
      }
      if (j >= n) err("Character '...' is not closed.");
      if (s.length === 0) err("Empty character '' is not allowed.");
      let code = 0; for (const ch of s) code = code * 256 + ch.charCodeAt(0);
      toks.push({ t: 'num', v: code, isFloat: false, isChar: true, line }); i = j + 1; continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i+1] || ''))) {
      let j = i, isFloat = false;
      if (c === '0' && (src[i+1] === 'x' || src[i+1] === 'X')) {
        j = i + 2; while (j < n && /[0-9a-fA-F]/.test(src[j])) j++;
        let text = src.slice(i, j); while (j < n && /[uUlL]/.test(src[j])) j++;
        toks.push({ t: 'num', v: parseInt(text, 16), isFloat: false, line }); i = j; continue;
      }
      while (j < n && /[0-9]/.test(src[j])) j++;
      if (src[j] === '.') { isFloat = true; j++; while (j < n && /[0-9]/.test(src[j])) j++; }
      if (src[j] === 'e' || src[j] === 'E') {
        let k = j + 1; if (src[k] === '+' || src[k] === '-') k++;
        if (/[0-9]/.test(src[k] || '')) { isFloat = true; j = k; while (j < n && /[0-9]/.test(src[j])) j++; }
      }
      let text = src.slice(i, j);
      let suffix = ''; while (j < n && /[uUlLfF]/.test(src[j])) { suffix += src[j]; j++; }
      if (/[fF]/.test(suffix)) isFloat = true;
      let val;
      if (!isFloat && text.length > 1 && text[0] === '0' && /^[0-7]+$/.test(text)) val = parseInt(text, 8);
      else val = isFloat ? parseFloat(text) : parseInt(text, 10);
      toks.push({ t: 'num', v: val, isFloat, line }); i = j; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i; while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
      const word = src.slice(i, j);
      toks.push({ t: KEYWORDS.has(word) ? 'kw' : 'id', v: word, line }); i = j; continue;
    }
    const three = src.substr(i, 3), two = src.substr(i, 2);
    if (['<<=','>>=','...'].includes(three)) { toks.push({ t: 'op', v: three, line }); i += 3; continue; }
    if (['++','--','+=','-=','*=','/=','%=','&=','|=','^=','==','!=','<=','>=','&&','||','->','<<','>>'].includes(two)) {
      toks.push({ t: 'op', v: two, line }); i += 2; continue;
    }
    if ('+-*/%=<>!&|^~?:;,()[]{}#.'.includes(c)) { toks.push({ t: 'op', v: c, line }); i++; continue; }
    err('Unexpected character "' + c + '".');
  }
  toks.push({ t: 'eof', v: '<end>', line });
  // macro expansion (object-like + simple function-like), a few passes
  let cur = toks;
  for (let pass = 0; pass < 8; pass++) {
    let changed = false; const next = [];
    for (let k = 0; k < cur.length; k++) {
      const tk = cur[k];
      if (tk.t === 'id' && defines.has(tk.v)) {
        const def = defines.get(tk.v);
        if (def.params === null) {
          const bodyToks = lexFragment(def.body, tk.line);
          next.push(...bodyToks); changed = true; continue;
        } else if (cur[k+1] && cur[k+1].v === '(') {
          // collect args
          let depth = 0, j = k + 1; const args = [[]];
          for (; j < cur.length; j++) {
            const a = cur[j];
            if (a.v === '(') { depth++; if (depth > 1) args[args.length-1].push(a); continue; }
            if (a.v === ')') { depth--; if (depth === 0) break; args[args.length-1].push(a); continue; }
            if (a.v === ',' && depth === 1) { args.push([]); continue; }
            args[args.length-1].push(a);
          }
          if (j < cur.length) {
            const bodyToks = lexFragment(def.body, tk.line);
            for (const bt of bodyToks) {
              const pi = def.params.indexOf(bt.v);
              if (bt.t === 'id' && pi >= 0 && args[pi]) next.push(...args[pi].map(x => ({...x, line: tk.line})));
              else next.push(bt);
            }
            k = j; changed = true; continue;
          }
        }
      }
      next.push(tk);
    }
    cur = next;
    if (!changed) break;
  }
  return cur;
}
function lexFragment(text, line) {
  if (!text.trim()) return [];
  const toks = lex(text, new Map());
  return toks.filter(t => t.t !== 'eof').map(t => ({ ...t, line }));
}
function readEscape(src, j) {
  const e = src[j+1];
  const map = { n:'\n', t:'\t', r:'\r', '0':'\0', '\\':'\\', '"':'"', "'":"'", a:'\x07', b:'\b', f:'\f', v:'\v' };
  if (e === 'x') {
    let k = j + 2, hex = '';
    while (/[0-9a-fA-F]/.test(src[k] || '')) { hex += src[k]; k++; }
    if (hex) return { ch: String.fromCharCode(parseInt(hex, 16) & 0xff), next: k };
  }
  if (/[0-7]/.test(e || '')) {
    let k = j + 1, oct = '';
    while (oct.length < 3 && /[0-7]/.test(src[k] || '')) { oct += src[k]; k++; }
    return { ch: String.fromCharCode(parseInt(oct, 8) & 0xff), next: k };
  }
  if (e === undefined) return { ch: '\\', next: j + 1 };
  return { ch: (e in map ? map[e] : e), next: j + 2 };
}

/* ---------------- Types ---------------- */
function T(base, extra) { return Object.assign({ base, ptr: 0, dims: null, unsigned: false, long: false, structName: null }, extra || {}); }
function cloneType(t) { return { ...t, dims: t.dims ? t.dims.slice() : null }; }
function isFloatType(t) { return t && t.ptr === 0 && !t.dims && (t.base === 'float' || t.base === 'double'); }
function isIntType(t) { return t && t.ptr === 0 && !t.dims && ['int','char','long','short','bool'].includes(t.base); }
function isPtrType(t) { return t && (t.ptr > 0 || !!t.dims); }
function elemType(t) { const c = cloneType(t); if (c.ptrToArray) { c.ptrToArray = false; c.ptr = 0; return c; } if (c.dims && c.dims.length) { c.dims = c.dims.slice(1); if (!c.dims.length) c.dims = null; } else if (c.ptr > 0) c.ptr--; return c; }
function decayType(t) { // array -> pointer to first element (handles 2D)
  const c = cloneType(t);
  if (c.dims && c.dims.length > 1) { c.dims = c.dims.slice(1); c.ptr = 1; c.ptrToArray = true; return c; }
  const e = elemType(t); e.dims = null; e.ptr = (t.ptr || 0) + 1; return e;
}
function ptrTo(t) { const c = cloneType(t); c.dims = null; c.ptr = (t.ptr || 0) + 1; return c; }
function typeName(t) {
  if (!t) return 'int';
  let s = t.base === 'struct' ? 'struct ' + (t.structName || '') : (t.unsigned ? 'unsigned ' : '') + t.base;
  if (t.ptr) s += ' ' + '*'.repeat(t.ptr);
  if (t.dims) s += t.dims.map(d => '[' + (d == null ? '' : d) + ']').join('');
  return s;
}
const TYPE_SIZES = { char:1, bool:1, short:2, int:4, float:4, long:8, double:8, void:1 };

/* ---------------- Parser ---------------- */
class Parser {
  constructor(toks) {
    this.toks = toks; this.pos = 0;
    this.typedefs = new Map([['FILE', T('void')], ['size_t', T('long', { unsigned: true })]]); // built-in typedefs
    this.structs = new Map();    // name -> {fields:[{name,type}], size(cells)}
    this.enumConsts = new Map();
  }
  peek(k) { return this.toks[Math.min(this.pos + (k || 0), this.toks.length - 1)]; }
  next() { return this.toks[this.pos++]; }
  at(v) { const t = this.peek(); return (t.t === 'op' || t.t === 'kw') && t.v === v; }
  eat(v) { if (this.at(v)) { this.pos++; return true; } return false; }
  expect(v, hint) {
    if (!this.eat(v)) {
      const t = this.peek();
      throw new CError('Expected "' + v + '" but found "' + t.v + '".' + (hint ? ' ' + hint : '') +
        (v === ';' ? ' / লাইনের শেষে সেমিকোলন (;) দিতে ভুলে গেছো?' : ''), t.line);
    }
  }
  isTypeStart(tk) {
    tk = tk || this.peek();
    if (tk.t === 'kw' && ['int','float','double','char','void','long','short','unsigned','signed','struct','union','enum','const','static','extern','volatile','register','auto','inline','_Bool','bool'].includes(tk.v)) return true;
    if (tk.t === 'id' && this.typedefs.has(tk.v)) return true;
    return false;
  }
  // Parse base type specifiers. Returns {type, isStatic} or null.
  parseTypeSpec() {
    let base = null, unsigned = false, long = false, isStatic = false, structName = null, saw = false;
    while (true) {
      const tk = this.peek();
      if (tk.t === 'kw') {
        if (['const','volatile','register','auto','inline','restrict','extern'].includes(tk.v)) { this.next(); saw = true; continue; }
        if (tk.v === 'static') { isStatic = true; this.next(); saw = true; continue; }
        if (tk.v === 'unsigned') { unsigned = true; this.next(); saw = true; continue; }
        if (tk.v === 'signed') { this.next(); saw = true; continue; }
        if (tk.v === 'long') { long = true; if (!base) base = 'long'; this.next(); saw = true; continue; }
        if (tk.v === 'short') { base = 'short'; this.next(); saw = true; continue; }
        if (['int','float','double','char','void','_Bool','bool'].includes(tk.v)) {
          base = tk.v === '_Bool' || tk.v === 'bool' ? 'bool' : tk.v;
          if (long && base === 'double') base = 'double';
          else if (long && base === 'int') base = 'long';
          this.next(); saw = true; continue;
        }
        if (tk.v === 'struct' || tk.v === 'union') { this.next(); const r = this.parseStructSpec(tk.v === 'union'); base = 'struct'; structName = r; saw = true; continue; }
        if (tk.v === 'enum') { this.next(); this.parseEnumSpec(); base = 'int'; saw = true; continue; }
      }
      if (tk.t === 'id' && this.typedefs.has(tk.v) && !base) {
        const td = cloneType(this.typedefs.get(tk.v));
        this.next();
        return { type: td, isStatic };
      }
      break;
    }
    if (!saw) return null;
    if (!base) base = 'int';
    return { type: T(base, { unsigned, long, structName }), isStatic };
  }
  parseStructSpec(isUnion) {
    let name = null;
    if (this.peek().t === 'id') name = this.next().v;
    if (this.eat('{')) {
      const fields = [];
      while (!this.at('}')) {
        if (this.peek().t === 'eof') throw new CError('Struct definition is not closed with }.', this.peek().line);
        const spec = this.parseTypeSpec();
        if (!spec) throw new CError('Expected a type inside struct, found "' + this.peek().v + '".', this.peek().line);
        while (true) {
          const decl = this.parseDeclarator(spec.type, true);
          if (this.eat(':')) this.parseExpr(); // bitfield width, ignored
          if (decl.name) fields.push({ name: decl.name, type: decl.type });
          if (!this.eat(',')) break;
        }
        this.expect(';');
      }
      this.expect('}');
      const key = name || ('__anon' + Math.random().toString(36).slice(2, 8));
      this.structs.set(key, { fields, union: !!isUnion });
      return key;
    }
    if (!name) throw new CError('Expected struct name.', this.peek().line);
    if (!this.structs.has(name)) this.structs.set(name, { fields: [], union: !!isUnion, incomplete: true });
    return name;
  }
  parseEnumSpec() {
    if (this.peek().t === 'id') this.next();
    if (this.eat('{')) {
      let val = 0;
      while (!this.at('}')) {
        const id = this.next();
        if (id.t !== 'id') throw new CError('Expected enum name, found "' + id.v + '".', id.line);
        if (this.eat('=')) { const e = this.parseAssignExpr(); val = constEval(e, this.enumConsts); }
        this.enumConsts.set(id.v, val++);
        if (!this.eat(',')) break;
      }
      this.expect('}');
    }
  }
  // Declarator: pointers, name, array dims, function params. abstract=true allows no name.
  parseDeclarator(baseType, abstract) {
    let ptr = 0;
    while (this.eat('*')) { ptr++; while (this.peek().t === 'kw' && ['const','volatile','restrict'].includes(this.peek().v)) this.next(); }
    let name = null, inner = null;
    if (this.at('(') && this.peek(1).t === 'op' && (this.peek(1).v === '*' || this.peek(1).v === '(')) {
      this.next(); inner = this.parseDeclarator(T('int'), abstract); this.expect(')');
      name = inner.name;
    } else if (this.peek().t === 'id') {
      name = this.next().v;
    } else if (!abstract) {
      throw new CError('Expected a name here, found "' + this.peek().v + '".', this.peek().line);
    }
    let dims = null, params = null, isFunc = false;
    while (true) {
      if (this.eat('[')) {
        let dim = null;
        if (!this.at(']')) { const e = this.parseAssignExpr(); dim = constEval(e, this.enumConsts); }
        this.expect(']');
        (dims = dims || []).push(dim);
      } else if (this.at('(')) {
        params = this.parseParams(); isFunc = true;
      } else break;
    }
    const type = cloneType(baseType);
    type.ptr = (baseType.ptr || 0) + ptr + (inner ? inner.type.ptr : 0);
    if (dims) type.dims = dims;
    if (inner && inner.type.dims && !type.dims) type.dims = inner.type.dims;
    return { name, type, params, isFunc };
  }
  parseParams() {
    this.expect('(');
    const params = [];
    if (this.eat(')')) return params;
    if (this.at('void') && this.peek(1).t === 'op' && this.peek(1).v === ')') { this.next(); this.next(); return params; }
    while (true) {
      if (this.eat('...')) { params.push({ name: null, type: T('int'), variadic: true }); break; }
      const spec = this.parseTypeSpec();
      if (!spec) throw new CError('Expected parameter type, found "' + this.peek().v + '".', this.peek().line);
      const decl = this.parseDeclarator(spec.type, true);
      // array parameter decays to pointer
      if (decl.type.dims) { decl.type = decayType(decl.type); }
      params.push({ name: decl.name, type: decl.type });
      if (!this.eat(',')) break;
    }
    this.expect(')');
    return params;
  }
  parseProgram() {
    const items = [];
    while (this.peek().t !== 'eof') {
      if (this.eat(';')) continue;
      const line = this.peek().line;
      if (this.at('typedef')) {
        this.next();
        const spec = this.parseTypeSpec();
        if (!spec) throw new CError('Expected a type after typedef.', line);
        while (true) {
          const decl = this.parseDeclarator(spec.type, true);
          if (decl.name) this.typedefs.set(decl.name, decl.type);
          if (!this.eat(',')) break;
        }
        this.expect(';');
        continue;
      }
      const spec = this.parseTypeSpec();
      if (!spec) throw new CError('Expected a type or function here, found "' + this.peek().v + '".', line);
      if (this.eat(';')) continue; // e.g. struct definition only
      const decl = this.parseDeclarator(spec.type, false);
      if (decl.isFunc) {
        if (this.at('{')) {
          const body = this.parseBlock();
          items.push({ kind: 'funcdef', name: decl.name, retType: decl.type, params: decl.params || [], body, line });
        } else {
          this.expect(';', 'Function declaration needs ; at the end.');
          items.push({ kind: 'funcdecl', name: decl.name, retType: decl.type, params: decl.params || [], line });
        }
        continue;
      }
      // global variable(s)
      const decls = [this.finishDeclarator(decl)];
      while (this.eat(',')) {
        const d = this.parseDeclarator(spec.type, false);
        decls.push(this.finishDeclarator(d));
      }
      this.expect(';');
      items.push({ kind: 'globaldecl', decls, line });
    }
    return items;
  }
  finishDeclarator(decl) {
    let init = null;
    if (this.eat('=')) init = this.parseInitializer();
    return { name: decl.name, type: decl.type, init, line: this.peek().line };
  }
  parseInitializer() {
    if (this.eat('{')) {
      const items = [];
      while (!this.at('}')) {
        // designated initializer .field = value (basic support)
        let designator = null;
        if (this.eat('.')) { designator = this.next().v; this.expect('='); }
        else if (this.at('[')) { this.next(); const e = this.parseAssignExpr(); designator = constEval(e, this.enumConsts); this.expect(']'); this.expect('='); }
        items.push({ designator, value: this.parseInitializer() });
        if (!this.eat(',')) break;
      }
      this.expect('}');
      return { kind: 'initlist', items, line: this.peek().line };
    }
    return this.parseAssignExpr();
  }
  parseBlock() {
    const line = this.peek().line;
    this.expect('{');
    const stmts = [];
    while (!this.at('}')) {
      if (this.peek().t === 'eof') throw new CError('Block { ... } is not closed. Check your braces. / ব্রেস } বন্ধ করা হয়নি।', line);
      stmts.push(this.parseStatement());
    }
    this.expect('}');
    return { kind: 'block', stmts, line };
  }
  parseDeclStatement() {
    const line = this.peek().line;
    let isTypedef = false;
    if (this.at('typedef')) { this.next(); isTypedef = true; }
    const spec = this.parseTypeSpec();
    if (!spec) throw new CError('Expected a type, found "' + this.peek().v + '".', line);
    if (this.eat(';')) return { kind: 'empty', line };
    const decls = [];
    while (true) {
      const decl = this.parseDeclarator(spec.type, false);
      if (isTypedef) { this.typedefs.set(decl.name, decl.type); }
      else if (decl.isFunc) { /* local prototype: ignore */ }
      else decls.push({ ...this.finishDeclarator(decl), isStatic: spec.isStatic });
      if (!this.eat(',')) break;
    }
    this.expect(';');
    return { kind: 'decl', decls, line };
  }
  parseStatement() {
    const tk = this.peek();
    const line = tk.line;
    if (tk.t === 'str' || tk.t === 'num') { const expr = this.parseExpr(); this.expect(';'); return { kind: 'exprstmt', expr, line }; }
    if (tk.v === '{') return this.parseBlock();
    if (tk.v === ';') { this.next(); return { kind: 'empty', line }; }
    if (tk.v === 'if') {
      this.next(); this.expect('('); const cond = this.parseExpr(); this.expect(')');
      const thenS = this.parseStatement();
      let elseS = null;
      if (this.at('else')) { this.next(); elseS = this.parseStatement(); }
      return { kind: 'if', cond, thenS, elseS, line };
    }
    if (tk.v === 'while') {
      this.next(); this.expect('('); const cond = this.parseExpr(); this.expect(')');
      return { kind: 'while', cond, body: this.parseStatement(), line };
    }
    if (tk.v === 'do') {
      this.next(); const body = this.parseStatement();
      if (this.next().v !== 'while') throw new CError('Expected "while" after do { ... }.', line);
      this.expect('('); const cond = this.parseExpr(); this.expect(')'); this.expect(';');
      return { kind: 'do', cond, body, line };
    }
    if (tk.v === 'for') {
      this.next(); this.expect('(');
      let init = null;
      if (!this.at(';')) {
        if (this.isTypeStart() || this.at('typedef')) init = this.parseDeclStatement();
        else { init = { kind: 'exprstmt', expr: this.parseExpr(), line }; this.expect(';'); }
      } else this.next();
      let cond = null;
      if (!this.at(';')) cond = this.parseExpr();
      this.expect(';');
      let step = null;
      if (!this.at(')')) step = this.parseExpr();
      this.expect(')');
      return { kind: 'for', init, cond, step, body: this.parseStatement(), line };
    }
    if (tk.v === 'switch') {
      this.next(); this.expect('('); const expr = this.parseExpr(); this.expect(')');
      const body = this.parseStatement();
      return { kind: 'switch', expr, body, line };
    }
    if (tk.v === 'case') {
      this.next(); const expr = this.parseAssignExpr(); this.expect(':');
      return { kind: 'case', expr, stmt: this.parseStatement(), line };
    }
    if (tk.v === 'default') {
      this.next(); this.expect(':');
      return { kind: 'default', stmt: this.parseStatement(), line };
    }
    if (tk.v === 'break') { this.next(); this.expect(';'); return { kind: 'break', line }; }
    if (tk.v === 'continue') { this.next(); this.expect(';'); return { kind: 'continue', line }; }
    if (tk.v === 'return') {
      this.next();
      let expr = null;
      if (!this.at(';')) expr = this.parseExpr();
      this.expect(';');
      return { kind: 'return', expr, line };
    }
    if (tk.v === 'goto') { this.next(); const label = this.next().v; this.expect(';'); return { kind: 'goto', label, line }; }
    if (tk.t === 'id' && this.peek(1).t === 'op' && this.peek(1).v === ':') {
      const label = this.next().v; this.next();
      return { kind: 'label', label, stmt: this.parseStatement(), line };
    }
    if (this.isTypeStart() || this.at('typedef')) return this.parseDeclStatement();
    const expr = this.parseExpr();
    this.expect(';');
    return { kind: 'exprstmt', expr, line };
  }
  parseExpr() { // comma
    let e = this.parseAssignExpr();
    while (this.at(',')) { const line = this.next().line; const r = this.parseAssignExpr(); e = { kind: 'comma', left: e, right: r, line }; }
    return e;
  }
  parseAssignExpr() {
    const e = this.parseTernary();
    const tk = this.peek();
    if (tk.t === 'op' && ['=','+=','-=','*=','/=','%=','&=','|=','^=','<<=','>>='].includes(tk.v)) {
      this.next();
      const value = this.parseAssignExpr();
      return { kind: 'assign', op: tk.v, target: e, value, line: tk.line };
    }
    return e;
  }
  parseTernary() {
    const cond = this.parseBinary(1);
    if (this.eat('?')) {
      const line = cond.line;
      const thenE = this.parseExpr();
      this.expect(':');
      const elseE = this.parseTernary();
      return { kind: 'ternary', cond, thenE, elseE, line };
    }
    return cond;
  }
  parseBinary(minPrec) {
    const PREC = { '||':1, '&&':2, '|':3, '^':4, '&':5, '==':6, '!=':6, '<':7, '>':7, '<=':7, '>=':7, '<<':8, '>>':8, '+':9, '-':9, '*':10, '/':10, '%':10 };
    let left = this.parseUnary();
    while (true) {
      const tk = this.peek();
      const prec = tk.t === 'op' ? PREC[tk.v] : undefined;
      if (!prec || prec < minPrec) break;
      this.next();
      const right = this.parseBinary(prec + 1);
      left = { kind: 'binary', op: tk.v, left, right, line: tk.line };
    }
    return left;
  }
  parseUnary() {
    const tk = this.peek();
    if (tk.t === 'op' && ['++','--'].includes(tk.v)) { this.next(); return { kind: 'preinc', op: tk.v, expr: this.parseUnary(), line: tk.line }; }
    if (tk.t === 'op' && ['-','+','!','~','&','*'].includes(tk.v)) { this.next(); return { kind: 'unary', op: tk.v, expr: this.parseUnary(), line: tk.line }; }
    if (tk.t === 'kw' && tk.v === 'sizeof') {
      this.next();
      if (this.at('(') && this.isTypeStart(this.peek(1))) {
        this.next(); const spec = this.parseTypeSpec(); const decl = this.parseDeclarator(spec.type, true); this.expect(')');
        return { kind: 'sizeofType', type: decl.type, line: tk.line };
      }
      return { kind: 'sizeofExpr', expr: this.parseUnary(), line: tk.line };
    }
    if (tk.t === 'op' && tk.v === '(' && this.isTypeStart(this.peek(1))) {
      // cast — but only if what follows the type is ')' then a unary expr start
      const save = this.pos;
      this.next(); const spec = this.parseTypeSpec(); const decl = this.parseDeclarator(spec.type, true);
      if (this.eat(')')) {
        // compound literal (Type){...}
        if (this.at('{')) { const init = this.parseInitializer(); return { kind: 'compound', type: decl.type, init, line: tk.line }; }
        return { kind: 'cast', type: decl.type, expr: this.parseUnary(), line: tk.line };
      }
      this.pos = save;
    }
    return this.parsePostfix();
  }
  parsePostfix() {
    let e = this.parsePrimary();
    while (true) {
      const tk = this.peek();
      if (tk.t !== 'op') break;
      if (tk.v === '[') { this.next(); const idx = this.parseExpr(); this.expect(']'); e = { kind: 'index', base: e, index: idx, line: tk.line }; }
      else if (tk.v === '(') {
        this.next(); const args = [];
        if (!this.at(')')) {
          while (true) { args.push(this.parseAssignExpr()); if (!this.eat(',')) break; }
        }
        this.expect(')');
        e = { kind: 'call', func: e, args, line: tk.line };
      }
      else if (tk.v === '.') { this.next(); const f = this.next(); e = { kind: 'member', base: e, field: f.v, arrow: false, line: tk.line }; }
      else if (tk.v === '->') { this.next(); const f = this.next(); e = { kind: 'member', base: e, field: f.v, arrow: true, line: tk.line }; }
      else if (tk.v === '++' || tk.v === '--') { this.next(); e = { kind: 'postinc', op: tk.v, expr: e, line: tk.line }; }
      else break;
    }
    return e;
  }
  parsePrimary() {
    const tk = this.next();
    if (tk.t === 'num') return { kind: 'num', value: tk.v, isFloat: !!tk.isFloat, isChar: !!tk.isChar, line: tk.line };
    if (tk.t === 'str') {
      let s = tk.v;
      while (this.peek().t === 'str') s += this.next().v; // adjacent string concat
      return { kind: 'str', value: s, line: tk.line };
    }
    if (tk.t === 'id') return { kind: 'id', name: tk.v, line: tk.line };
    if (tk.t === 'op' && tk.v === '(') { const e = this.parseExpr(); this.expect(')'); return e; }
    throw new CError('Unexpected "' + tk.v + '" here. / এখানে "' + tk.v + '" আসার কথা না।', tk.line);
  }
}
function constEval(e, enumConsts) {
  if (!e) return 0;
  switch (e.kind) {
    case 'num': return e.value;
    case 'id': if (enumConsts && enumConsts.has(e.name)) return enumConsts.get(e.name); throw new CError('"' + e.name + '" is not a constant here.', e.line);
    case 'unary': { const v = constEval(e.expr, enumConsts); return e.op === '-' ? -v : e.op === '~' ? ~v : e.op === '!' ? (v ? 0 : 1) : v; }
    case 'binary': {
      const a = constEval(e.left, enumConsts), b = constEval(e.right, enumConsts);
      switch (e.op) { case '+': return a+b; case '-': return a-b; case '*': return a*b; case '/': return Math.trunc(a/b);
        case '%': return a%b; case '<<': return a<<b; case '>>': return a>>b; case '|': return a|b; case '&': return a&b; case '^': return a^b; }
      break;
    }
    case 'cast': return constEval(e.expr, enumConsts);
    case 'sizeofType': return TYPE_SIZES[e.type.base] || 4;
  }
  throw new CError('Expected a constant number here.', e.line);
}

/* ---------------- Interpreter ---------------- */
const NULL_PTR = Object.freeze({ __ptr: true, block: -1, offset: 0 });
function isPtr(v) { return v !== null && typeof v === 'object' && v.__ptr === true; }
function makePtr(block, offset) { return { __ptr: true, block, offset }; }

class Interp {
  constructor(parser, stdinText) {
    this.parser = parser;
    this.functions = new Map();
    this.globals = new Map();
    this.blocks = [];            // block id -> {cells:[], freed:bool}
    this.output = '';
    this.stdin = stdinText || '';
    this.stdinPos = 0;
    this.steps = 0;
    this.stepLimit = 4000000;
    this.outputLimit = 300000;
    this.callDepth = 0;
    this.randState = 1;
    this.stringBlocks = new Map();
    this.staticVars = new Map();
    this.vfiles = new Map();     // name -> {content} virtual files (file handling practice)
    this.openFiles = new Map();  // block id -> {file, mode, pos}
  }
  step(line) {
    if (++this.steps > this.stepLimit) {
      throw new CError('Program ran too long — maybe an infinite loop? Check your loop condition. / প্রোগ্রাম অনেকক্ষণ চলছে — হয়তো infinite loop হয়েছে। লুপের শর্তটা চেক করো।', line);
    }
  }
  emit(s) {
    this.output += s;
    if (this.output.length > this.outputLimit) {
      this.output = this.output.slice(0, this.outputLimit);
      throw new CError('Output is too long — maybe an infinite loop printing forever. / আউটপুট অনেক বড় হয়ে গেছে — হয়তো infinite loop-এ প্রিন্ট হচ্ছে।', 0);
    }
  }
  alloc(cells) { this.blocks.push({ cells: new Array(Math.max(1, cells)).fill(0), freed: false }); return this.blocks.length - 1; }
  blockOf(ptr, line) {
    if (!isPtr(ptr) || ptr.block < 0) throw new CError('You tried to use a NULL pointer. / NULL পয়েন্টার ব্যবহার করা হয়েছে।', line);
    const b = this.blocks[ptr.block];
    if (!b) throw new CError('Invalid pointer.', line);
    if (b.freed) throw new CError('This memory was already free()d.', line);
    return b;
  }
  readCell(ptr, line) {
    const b = this.blockOf(ptr, line);
    if (ptr.offset < 0 || ptr.offset >= b.cells.length)
      throw new CError('Array index out of bounds (index ' + ptr.offset + ', size ' + b.cells.length + '). / অ্যারের সীমার বাইরে index ব্যবহার হয়েছে।', line);
    return b.cells[ptr.offset];
  }
  writeCell(ptr, value, line) {
    const b = this.blockOf(ptr, line);
    if (ptr.offset < 0 || ptr.offset >= b.cells.length)
      throw new CError('Array index out of bounds (index ' + ptr.offset + ', size ' + b.cells.length + '). / অ্যারের সীমার বাইরে index ব্যবহার হয়েছে।', line);
    b.cells[ptr.offset] = value;
  }
  /* struct layout in cells */
  structDef(type, line) {
    const def = this.parser.structs.get(type.structName);
    if (!def || def.incomplete) throw new CError('Struct "' + (type.structName || '?') + '" is not defined.', line);
    if (!def.layout) {
      let offset = 0; const layout = new Map();
      for (const f of def.fields) {
        const cells = this.cellCount(f.type, line);
        layout.set(f.name, { offset: def.union ? 0 : offset, type: f.type, cells });
        if (def.union) offset = Math.max(offset, cells); else offset += cells;
      }
      def.layout = layout; def.sizeCells = Math.max(1, offset);
    }
    return def;
  }
  cellCount(type, line) {
    if (type.ptrToArray) return 1;
    if (type.dims && type.dims.length) {
      let total = 1;
      for (const d of type.dims) { if (d == null) throw new CError('Array size is missing.', line); total *= d; }
      const inner = cloneType(type); inner.dims = null;
      return total * this.cellCount(inner, line);
    }
    if (type.ptr > 0) return 1;
    if (type.base === 'struct') return this.structDef(type, line).sizeCells;
    return 1;
  }
  byteSize(type, line) {
    if (type.ptrToArray) return 8;
    if (type.dims && type.dims.length) {
      let total = 1; for (const d of type.dims) total *= (d == null ? 0 : d);
      const inner = cloneType(type); inner.dims = null;
      return total * this.byteSize(inner, line);
    }
    if (type.ptr > 0) return 8;
    if (type.base === 'struct') {
      const def = this.structDef(type, line);
      let bytes = 0;
      for (const f of def.fields) bytes = def.union ? Math.max(bytes, this.byteSize(f.type, line)) : bytes + this.byteSize(f.type, line);
      return bytes;
    }
    return TYPE_SIZES[type.base] || 4;
  }
  convert(value, type) {
    if (!type) return value;
    if (type.ptr > 0) {
      if (value === 0 || value === null || value === undefined) return NULL_PTR;
      if (isPtr(value)) return value;
      return NULL_PTR;
    }
    if (type.dims) return value;
    if (type.base === 'struct') return value;
    if (isPtr(value)) return value.offset; // crude, avoids crashes
    const num = typeof value === 'number' ? value : 0;
    if (type.base === 'float' || type.base === 'double') return num;
    if (type.base === 'char') { let v = Math.trunc(num) & 0xff; if (!type.unsigned && v > 127) v -= 256; return v; }
    if (type.base === 'bool') return num ? 1 : 0;
    if (type.unsigned) return Math.trunc(num) >>> 0;
    if (type.base === 'short') { let v = Math.trunc(num) & 0xffff; if (v > 32767) v -= 65536; return v; }
    if (type.base === 'long') return Math.trunc(num);
    return Math.trunc(num) | 0 === Math.trunc(num) && Math.abs(num) < 2147483648 ? Math.trunc(num) : Math.trunc(num);
  }
  truthy(v) { if (isPtr(v)) return v.block >= 0; return !!v; }
  stringBlock(s) {
    if (this.stringBlocks.has(s)) return this.stringBlocks.get(s);
    const id = this.alloc(s.length + 1);
    const cells = this.blocks[id].cells;
    for (let i = 0; i < s.length; i++) cells[i] = s.charCodeAt(i) & 0xff;
    cells[s.length] = 0;
    const p = makePtr(id, 0);
    this.stringBlocks.set(s, p);
    return p;
  }
  readString(ptr, line) {
    if (!isPtr(ptr) || ptr.block < 0) return '(null)';
    const b = this.blockOf(ptr, line);
    let s = '';
    for (let i = ptr.offset; i < b.cells.length; i++) {
      const c = b.cells[i];
      if (c === 0 || c === undefined) break;
      s += String.fromCharCode(typeof c === 'number' ? c & 0xff : 63);
      if (s.length > 100000) break;
    }
    return s;
  }
  writeString(ptr, s, line, maxLen) {
    const b = this.blockOf(ptr, line);
    let i = 0;
    for (; i < s.length && (maxLen === undefined || i < maxLen); i++) {
      if (ptr.offset + i >= b.cells.length) throw new CError('String does not fit in the char array (buffer overflow). / char অ্যারেতে জায়গা কম।', line);
      b.cells[ptr.offset + i] = s.charCodeAt(i) & 0xff;
    }
    if (maxLen === undefined || i < maxLen) {
      if (ptr.offset + i < b.cells.length) b.cells[ptr.offset + i] = 0;
    }
    return i;
  }
  /* scopes: array of Maps, innermost last; globals separate */
  lookupVar(env, name) {
    for (let i = env.length - 1; i >= 0; i--) if (env[i].has(name)) return env[i].get(name);
    if (this.globals.has(name)) return this.globals.get(name);
    return null;
  }
  declareVar(env, name, type, line) {
    const cells = this.cellCount(type, line);
    const block = this.alloc(cells);
    const v = { name, type: cloneType(type), block };
    env[env.length - 1].set(name, v);
    return v;
  }
  varPtr(v) { return makePtr(v.block, 0); }
  /* value of a variable: array decays to pointer, struct = block pointer, scalar = cell */
  loadVar(v, line) {
    if (v.type.ptrToArray) return { v: this.blocks[v.block].cells[0], t: v.type };
    if (v.type.dims && v.type.dims.length) return { v: this.varPtr(v), t: decayType(v.type) };
    if (v.type.base === 'struct' && v.type.ptr === 0) return { v: this.varPtr(v), t: v.type };
    return { v: this.blocks[v.block].cells[0], t: v.type };
  }
  copyCells(dstPtr, srcPtr, count, line) {
    const db = this.blockOf(dstPtr, line), sb = this.blockOf(srcPtr, line);
    for (let i = 0; i < count; i++) db.cells[dstPtr.offset + i] = sb.cells[srcPtr.offset + i];
  }
  /* ---- declarations ---- */
  execDecl(decl, env, isGlobal) {
    const line = decl.line || 0;
    let type = cloneType(decl.type);
    // infer array size from initializer
    if (type.dims && type.dims.length && type.dims[0] == null) {
      if (decl.init && decl.init.kind === 'initlist') type.dims[0] = decl.init.items.length;
      else if (decl.init && decl.init.kind === 'str') type.dims[0] = decl.init.value.length + 1;
      else throw new CError('Array "' + decl.name + '" needs a size, like int ' + decl.name + '[10];', line);
    }
    if (decl.isStatic && !isGlobal) {
      const key = decl.name + '@' + line;
      if (this.staticVars.has(key)) { env[env.length-1].set(decl.name, this.staticVars.get(key)); return; }
      const v = this.declareVar(env, decl.name, type, line);
      this.staticVars.set(key, v);
      if (decl.init) this.applyInit(v, type, decl.init, env, line);
      return;
    }
    let v;
    if (isGlobal) {
      const cells = this.cellCount(type, line);
      v = { name: decl.name, type, block: this.alloc(cells) };
      this.globals.set(decl.name, v);
    } else v = this.declareVar(env, decl.name, type, line);
    if (decl.init) this.applyInit(v, type, decl.init, env, line);
  }
  applyInit(v, type, init, env, line) {
    const base = this.varPtr(v);
    this.initInto(base, type, init, env, line);
  }
  initInto(ptr, type, init, env, line) {
    if (type.dims && type.dims.length) {
      const el = elemType(type);
      if (init.kind === 'str' && type.base === 'char' && type.dims.length === 1) {
        const s = init.value;
        const b = this.blockOf(ptr, line);
        for (let i = 0; i < s.length && i < b.cells.length - ptr.offset; i++) b.cells[ptr.offset + i] = s.charCodeAt(i) & 0xff;
        return;
      }
      if (init.kind === 'initlist') {
        const elCells = this.cellCount(el, line);
        let idx = 0;
        for (const item of init.items) {
          if (typeof item.designator === 'number') idx = item.designator;
          // flattened initializer for multi-dim: {1,2,3,4} into int a[2][2]
          if (el.dims && item.value.kind !== 'initlist') {
            const flat = this.flattenInit(init);
            const scalar = cloneType(type); scalar.dims = null;
            flat.forEach((val, i) => {
              const r = this.evalExpr(val, env);
              this.writeCell(makePtr(ptr.block, ptr.offset + i), this.convert(r.v, scalar), line);
            });
            return;
          }
          this.initInto(makePtr(ptr.block, ptr.offset + idx * elCells), el, item.value, env, line);
          idx++;
        }
        return;
      }
      throw new CError('Array initializer should look like {1, 2, 3}.', line);
    }
    if (type.base === 'struct' && type.ptr === 0) {
      if (init.kind === 'initlist') {
        const def = this.structDef(type, line);
        let idx = 0;
        for (const item of init.items) {
          let field;
          if (typeof item.designator === 'string') field = def.fields.find(f => f.name === item.designator);
          else field = def.fields[idx];
          if (!field) throw new CError('Too many values in struct initializer.', line);
          const lay = def.layout.get(field.name);
          this.initInto(makePtr(ptr.block, ptr.offset + lay.offset), field.type, item.value, env, line);
          idx++;
        }
        return;
      }
      const r = this.evalExpr(init, env);
      if (isPtr(r.v)) this.copyCells(ptr, r.v, this.cellCount(type, line), line);
      return;
    }
    const r = this.evalExpr(init, env);
    this.writeCell(ptr, this.convert(r.v, type), line);
  }
  flattenInit(init) {
    const out = [];
    for (const item of init.items) {
      if (item.value.kind === 'initlist') out.push(...this.flattenInit(item.value));
      else out.push(item.value);
    }
    return out;
  }

  /* ---- statements ---- */
  execStmt(node, env) {
    this.step(node.line);
    switch (node.kind) {
      case 'empty': return;
      case 'block': {
        env.push(new Map());
        try { for (const s of node.stmts) this.execStmt(s, env); }
        finally { env.pop(); }
        return;
      }
      case 'decl': for (const d of node.decls) this.execDecl(d, env, false); return;
      case 'exprstmt': this.evalExpr(node.expr, env); return;
      case 'if': {
        const c = this.evalExpr(node.cond, env);
        if (this.truthy(c.v)) this.execStmt(node.thenS, env);
        else if (node.elseS) this.execStmt(node.elseS, env);
        return;
      }
      case 'while': {
        while (true) {
          this.step(node.line);
          if (!this.truthy(this.evalExpr(node.cond, env).v)) break;
          try { this.execStmt(node.body, env); }
          catch (e) { if (e instanceof BreakSignal) break; if (e instanceof ContinueSignal) continue; throw e; }
        }
        return;
      }
      case 'do': {
        while (true) {
          this.step(node.line);
          try { this.execStmt(node.body, env); }
          catch (e) { if (e instanceof BreakSignal) break; if (!(e instanceof ContinueSignal)) throw e; }
          if (!this.truthy(this.evalExpr(node.cond, env).v)) break;
        }
        return;
      }
      case 'for': {
        env.push(new Map());
        try {
          if (node.init) this.execStmt(node.init, env);
          while (true) {
            this.step(node.line);
            if (node.cond && !this.truthy(this.evalExpr(node.cond, env).v)) break;
            try { this.execStmt(node.body, env); }
            catch (e) { if (e instanceof BreakSignal) break; if (!(e instanceof ContinueSignal)) throw e; }
            if (node.step) this.evalExpr(node.step, env);
          }
        } finally { env.pop(); }
        return;
      }
      case 'switch': return this.execSwitch(node, env);
      case 'case': case 'default': case 'label': return this.execStmt(node.stmt, env);
      case 'break': throw new BreakSignal();
      case 'continue': throw new ContinueSignal();
      case 'return': throw new ReturnSignal(node.expr ? this.evalExpr(node.expr, env) : { v: 0, t: T('int') });
      case 'goto': throw new CError('goto is not supported in JellyCode. Use loops/if instead. / goto সাপোর্ট করে না, লুপ ব্যবহার করো।', node.line);
      default: throw new CError('Unknown statement.', node.line);
    }
  }
  execSwitch(node, env) {
    const val = this.evalExpr(node.expr, env).v;
    // flatten body statements, remembering case/default positions
    const flat = [];
    const collect = (s) => {
      if (!s) return;
      if (s.kind === 'block') { s.stmts.forEach(collect); return; }
      if (s.kind === 'case' || s.kind === 'default' || s.kind === 'label') { flat.push(s); collect(s.stmt); return; }
      flat.push(s);
    };
    collect(node.body);
    let start = -1, defIdx = -1;
    for (let i = 0; i < flat.length; i++) {
      const s = flat[i];
      if (s.kind === 'case') {
        const cv = this.evalExpr(s.expr, env).v;
        if (cv === val || (typeof cv === 'number' && typeof val === 'number' && Math.trunc(cv) === Math.trunc(val))) { start = i; break; }
      } else if (s.kind === 'default' && defIdx < 0) defIdx = i;
    }
    if (start < 0) start = defIdx;
    if (start < 0) return;
    env.push(new Map());
    try {
      for (let i = start; i < flat.length; i++) {
        const s = flat[i];
        if (s.kind === 'case' || s.kind === 'default' || s.kind === 'label') continue;
        this.execStmt(s, env);
      }
    } catch (e) {
      if (!(e instanceof BreakSignal)) throw e;
    } finally { env.pop(); }
  }

  /* ---- expressions ---- */
  evalRef(node, env) {
    switch (node.kind) {
      case 'id': {
        const v = this.lookupVar(env, node.name);
        if (!v) throw new CError('"' + node.name + '" is not declared. Declare it first, like int ' + node.name + '; / "' + node.name + '" declare করা হয়নি।', node.line);
        return { ptr: this.varPtr(v), type: v.type };
      }
      case 'unary': {
        if (node.op === '*') {
          const r = this.evalExpr(node.expr, env);
          if (!isPtr(r.v)) throw new CError('Cannot dereference (*) a non-pointer.', node.line);
          return { ptr: r.v, type: elemType(r.t) };
        }
        break;
      }
      case 'index': {
        const base = this.evalExpr(node.base, env);
        const idx = this.evalExpr(node.index, env);
        if (!isPtr(base.v)) throw new CError('Only arrays/pointers can use [ ].', node.line);
        const el = elemType(base.t);
        const cells = this.cellCount(el, node.line);
        return { ptr: makePtr(base.v.block, base.v.offset + Math.trunc(idx.v) * cells), type: el };
      }
      case 'member': {
        let basePtr, baseType;
        if (node.arrow) {
          const r = this.evalExpr(node.base, env);
          if (!isPtr(r.v)) throw new CError('-> needs a struct pointer.', node.line);
          basePtr = r.v; baseType = elemType(r.t);
        } else {
          const ref = this.evalRef(node.base, env);
          basePtr = ref.ptr; baseType = ref.type;
        }
        if (baseType.base !== 'struct') throw new CError('"' + node.field + '" member used on a non-struct.', node.line);
        const def = this.structDef(baseType, node.line);
        const lay = def.layout.get(node.field);
        if (!lay) throw new CError('Struct has no member named "' + node.field + '". Members: ' + def.fields.map(f => f.name).join(', ') + '.', node.line);
        return { ptr: makePtr(basePtr.block, basePtr.offset + lay.offset), type: lay.type };
      }
    }
    throw new CError('This cannot be assigned to (not a variable). / এখানে মান রাখা যাবে না।', node.line);
  }
  loadRef(ref, line) {
    const t = ref.type;
    if (t.ptrToArray) return { v: this.readCell(ref.ptr, line), t };
    if (t.dims && t.dims.length) return { v: ref.ptr, t: decayType(t) };
    if (t.base === 'struct' && t.ptr === 0) return { v: ref.ptr, t };
    return { v: this.readCell(ref.ptr, line), t };
  }
  storeRef(ref, value, line) {
    const t = ref.type;
    if (t.base === 'struct' && t.ptr === 0 && !t.dims) {
      if (isPtr(value)) this.copyCells(ref.ptr, value, this.cellCount(t, line), line);
      return value;
    }
    const converted = this.convert(value, t);
    this.writeCell(ref.ptr, converted, line);
    return converted;
  }
  evalExpr(node, env) {
    this.step(node.line || 0);
    switch (node.kind) {
      case 'num': return { v: node.value, t: node.isChar ? T('int') : T(node.isFloat ? 'double' : 'int') };
      case 'str': return { v: this.stringBlock(node.value), t: ptrTo(T('char')) };
      case 'id': {
        const v = this.lookupVar(env, node.name);
        if (v) return this.loadVar(v, node.line);
        if (this.parser.enumConsts.has(node.name)) return { v: this.parser.enumConsts.get(node.name), t: T('int') };
        if (this.functions.has(node.name) || BUILTINS[node.name]) return { v: { __func: node.name }, t: T('int', { ptr: 1 }) };
        if (node.name === 'NULL') return { v: NULL_PTR, t: T('void', { ptr: 1 }) };
        if (node.name === 'true') return { v: 1, t: T('int') };
        if (node.name === 'false') return { v: 0, t: T('int') };
        throw new CError('"' + node.name + '" is not declared. Declare it first, like int ' + node.name + '; / "' + node.name + '" declare করা হয়নি।', node.line);
      }
      case 'comma': this.evalExpr(node.left, env); return this.evalExpr(node.right, env);
      case 'ternary': return this.truthy(this.evalExpr(node.cond, env).v) ? this.evalExpr(node.thenE, env) : this.evalExpr(node.elseE, env);
      case 'cast': {
        const r = this.evalExpr(node.expr, env);
        if (node.type.ptr > 0) return { v: isPtr(r.v) ? r.v : (r.v === 0 ? NULL_PTR : r.v), t: node.type };
        return { v: this.convert(r.v, node.type), t: node.type };
      }
      case 'sizeofType': return { v: this.byteSize(node.type, node.line), t: T('long', { unsigned: true }) };
      case 'sizeofExpr': {
        if (node.expr.kind === 'id') {
          const v = this.lookupVar(env, node.expr.name);
          if (v) return { v: this.byteSize(v.type, node.line), t: T('long', { unsigned: true }) };
        }
        if (node.expr.kind === 'str') return { v: node.expr.value.length + 1, t: T('long', { unsigned: true }) };
        const r = this.evalExpr(node.expr, env);
        return { v: this.byteSize(r.t, node.line), t: T('long', { unsigned: true }) };
      }
      case 'compound': {
        const block = this.alloc(this.cellCount(node.type, node.line));
        const ptr = makePtr(block, 0);
        this.initInto(ptr, node.type, node.init, env, node.line);
        return this.loadRef({ ptr, type: node.type }, node.line);
      }
      case 'unary': return this.evalUnary(node, env);
      case 'preinc': case 'postinc': {
        const ref = this.evalRef(node.expr, env);
        const cur = this.loadRef(ref, node.line);
        const delta = node.op === '++' ? 1 : -1;
        let nv;
        if (isPtr(cur.v)) nv = makePtr(cur.v.block, cur.v.offset + delta * this.cellCount(elemType(cur.t), node.line));
        else nv = cur.v + delta;
        const stored = this.storeRef(ref, nv, node.line);
        return node.kind === 'preinc' ? { v: stored, t: ref.type } : cur;
      }
      case 'assign': return this.evalAssign(node, env);
      case 'binary': return this.evalBinary(node, env);
      case 'index': case 'member': return this.loadRef(this.evalRef(node, env), node.line);
      case 'call': return this.evalCall(node, env);
      default: throw new CError('Cannot evaluate this expression.', node.line);
    }
  }
  evalUnary(node, env) {
    if (node.op === '&') {
      // &array / &struct / &scalar / &a[i] / &s.field
      const ref = this.evalRef(node.expr, env);
      return { v: ref.ptr, t: ptrTo(ref.type.dims ? elemType(ref.type) : ref.type) };
    }
    if (node.op === '*') return this.loadRef(this.evalRef(node, env), node.line);
    const r = this.evalExpr(node.expr, env);
    switch (node.op) {
      case '-': return { v: -r.v, t: isFloatType(r.t) ? r.t : T('int') };
      case '+': return r;
      case '!': return { v: this.truthy(r.v) ? 0 : 1, t: T('int') };
      case '~': return { v: ~Math.trunc(r.v), t: T('int') };
    }
    throw new CError('Unknown operator ' + node.op, node.line);
  }
  evalAssign(node, env) {
    const ref = this.evalRef(node.target, env);
    if (node.op === '=') {
      const r = this.evalExpr(node.value, env);
      const stored = this.storeRef(ref, r.v, node.line);
      return { v: ref.type.base === 'struct' && ref.type.ptr === 0 ? ref.ptr : stored, t: ref.type };
    }
    const cur = this.loadRef(ref, node.line);
    const r = this.evalExpr(node.value, env);
    const binOp = node.op.slice(0, -1);
    const result = this.applyBinary(binOp, cur, r, node.line);
    const stored = this.storeRef(ref, result.v, node.line);
    return { v: stored, t: ref.type };
  }
  evalBinary(node, env) {
    if (node.op === '&&') {
      const l = this.evalExpr(node.left, env);
      if (!this.truthy(l.v)) return { v: 0, t: T('int') };
      return { v: this.truthy(this.evalExpr(node.right, env).v) ? 1 : 0, t: T('int') };
    }
    if (node.op === '||') {
      const l = this.evalExpr(node.left, env);
      if (this.truthy(l.v)) return { v: 1, t: T('int') };
      return { v: this.truthy(this.evalExpr(node.right, env).v) ? 1 : 0, t: T('int') };
    }
    const l = this.evalExpr(node.left, env);
    const r = this.evalExpr(node.right, env);
    return this.applyBinary(node.op, l, r, node.line);
  }
  applyBinary(op, l, r, line) {
    const lv = l.v, rv = r.v;
    // pointer arithmetic
    if (isPtr(lv) && typeof rv === 'number' && (op === '+' || op === '-')) {
      const cells = this.cellCount(elemType(l.t), line);
      return { v: makePtr(lv.block, lv.offset + (op === '+' ? 1 : -1) * Math.trunc(rv) * cells), t: l.t };
    }
    if (typeof lv === 'number' && isPtr(rv) && op === '+') {
      const cells = this.cellCount(elemType(r.t), line);
      return { v: makePtr(rv.block, rv.offset + Math.trunc(lv) * cells), t: r.t };
    }
    if (isPtr(lv) && isPtr(rv)) {
      if (op === '-') {
        const cells = Math.max(1, this.cellCount(elemType(l.t), line));
        return { v: Math.trunc((lv.offset - rv.offset) / cells), t: T('long') };
      }
      const eq = lv.block === rv.block && lv.offset === rv.offset;
      switch (op) {
        case '==': return { v: eq ? 1 : 0, t: T('int') };
        case '!=': return { v: eq ? 0 : 1, t: T('int') };
        case '<': return { v: lv.offset < rv.offset ? 1 : 0, t: T('int') };
        case '>': return { v: lv.offset > rv.offset ? 1 : 0, t: T('int') };
        case '<=': return { v: lv.offset <= rv.offset ? 1 : 0, t: T('int') };
        case '>=': return { v: lv.offset >= rv.offset ? 1 : 0, t: T('int') };
      }
      throw new CError('Operator ' + op + ' cannot be used on pointers.', line);
    }
    if (isPtr(lv) || isPtr(rv)) {
      // pointer == 0 / != NULL
      const p = isPtr(lv) ? lv : rv, other = isPtr(lv) ? rv : lv;
      if ((op === '==' || op === '!=') && other === 0) {
        const isNull = p.block < 0;
        return { v: (op === '==') === isNull ? 1 : 0, t: T('int') };
      }
      throw new CError('Cannot use ' + op + ' between pointer and number like this.', line);
    }
    const floaty = isFloatType(l.t) || isFloatType(r.t);
    const rt = floaty ? T('double') : T('int');
    switch (op) {
      case '+': return { v: floaty ? lv + rv : Math.trunc(lv) + Math.trunc(rv), t: rt };
      case '-': return { v: floaty ? lv - rv : Math.trunc(lv) - Math.trunc(rv), t: rt };
      case '*': return { v: floaty ? lv * rv : Math.trunc(lv) * Math.trunc(rv), t: rt };
      case '/':
        if (rv === 0) throw new CError(floaty ? 'Division by zero.' : 'Division by zero! / শূন্য দিয়ে ভাগ করা যায় না।', line);
        return { v: floaty ? lv / rv : Math.trunc(Math.trunc(lv) / Math.trunc(rv)), t: rt };
      case '%':
        if (Math.trunc(rv) === 0) throw new CError('Modulo (%) by zero! / শূন্য দিয়ে % করা যায় না।', line);
        return { v: Math.trunc(lv) % Math.trunc(rv), t: T('int') };
      case '==': return { v: lv === rv ? 1 : 0, t: T('int') };
      case '!=': return { v: lv !== rv ? 1 : 0, t: T('int') };
      case '<': return { v: lv < rv ? 1 : 0, t: T('int') };
      case '>': return { v: lv > rv ? 1 : 0, t: T('int') };
      case '<=': return { v: lv <= rv ? 1 : 0, t: T('int') };
      case '>=': return { v: lv >= rv ? 1 : 0, t: T('int') };
      case '&': return { v: Math.trunc(lv) & Math.trunc(rv), t: T('int') };
      case '|': return { v: Math.trunc(lv) | Math.trunc(rv), t: T('int') };
      case '^': return { v: Math.trunc(lv) ^ Math.trunc(rv), t: T('int') };
      case '<<': return { v: Math.trunc(lv) << Math.trunc(rv), t: T('int') };
      case '>>': return { v: Math.trunc(lv) >> Math.trunc(rv), t: T('int') };
    }
    throw new CError('Unknown operator ' + op, line);
  }
  evalCall(node, env) {
    let name = null;
    if (node.func.kind === 'id') name = node.func.name;
    else {
      const f = this.evalExpr(node.func, env);
      if (f.v && f.v.__func) name = f.v.__func;
    }
    if (!name) throw new CError('This is not a function you can call.', node.line);
    if (!this.functions.has(name) && BUILTINS[name]) {
      return BUILTINS[name](this, node.args, env, node.line);
    }
    const fn = this.functions.get(name);
    if (!fn) throw new CError('Function "' + name + '" is not defined. / "' + name + '" ফাংশনটা বানানো হয়নি।', node.line);
    if (this.callDepth > 500) throw new CError('Too much recursion — function keeps calling itself. Check the base case. / অনেক বেশি recursion হয়েছে, base case চেক করো।', node.line);
    const argVals = node.args.map(a => this.evalExpr(a, env));
    const paramScope = new Map();
    fn.params.forEach((p, i) => {
      if (!p.name) return;
      const av = argVals[i] || { v: 0, t: p.type };
      const cells = this.cellCount(p.type, node.line);
      const block = this.alloc(cells);
      const v = { name: p.name, type: cloneType(p.type), block };
      paramScope.set(p.name, v);
      if (p.type.base === 'struct' && p.type.ptr === 0 && isPtr(av.v)) this.copyCells(makePtr(block, 0), av.v, cells, node.line);
      else this.blocks[block].cells[0] = this.convert(av.v, p.type);
    });
    this.callDepth++;
    try {
      this.execStmt(fn.body, [paramScope]);
      return { v: 0, t: fn.retType };
    } catch (e) {
      if (e instanceof ReturnSignal) {
        const rv = e.value;
        if (fn.retType.base === 'struct' && fn.retType.ptr === 0 && isPtr(rv.v)) {
          const block = this.alloc(this.cellCount(fn.retType, node.line));
          this.copyCells(makePtr(block, 0), rv.v, this.cellCount(fn.retType, node.line), node.line);
          return { v: makePtr(block, 0), t: fn.retType };
        }
        return { v: this.convert(rv.v, fn.retType), t: fn.retType };
      }
      throw e;
    } finally { this.callDepth--; }
  }
}

/* ---------------- printf / scanf ---------------- */
function formatPrintf(interp, fmt, args, env, line) {
  let out = '', ai = 0;
  for (let i = 0; i < fmt.length; i++) {
    if (fmt[i] !== '%') { out += fmt[i]; continue; }
    if (fmt[i+1] === '%') { out += '%'; i++; continue; }
    let j = i + 1, flags = '';
    while (j < fmt.length && '-+ #0'.includes(fmt[j])) flags += fmt[j++];
    let width = '';
    if (fmt[j] === '*') { width = String(Math.trunc(interp.evalExpr(args[ai++], env).v)); j++; }
    else while (j < fmt.length && /[0-9]/.test(fmt[j])) width += fmt[j++];
    let prec = null;
    if (fmt[j] === '.') {
      j++; prec = '';
      if (fmt[j] === '*') { prec = String(Math.trunc(interp.evalExpr(args[ai++], env).v)); j++; }
      else while (j < fmt.length && /[0-9]/.test(fmt[j])) prec += fmt[j++];
      if (prec === '') prec = '0';
    }
    let length = '';
    while (j < fmt.length && 'hlLzjt'.includes(fmt[j])) length += fmt[j++];
    const spec = fmt[j];
    if (spec === undefined) { out += '%'; break; }
    i = j;
    if (ai >= args.length) throw new CError('printf: not enough arguments for the format string. / printf-এ আর্গুমেন্ট কম দেওয়া হয়েছে।', line);
    const arg = interp.evalExpr(args[ai++], env);
    out += formatOne(interp, spec, flags, width ? parseInt(width, 10) : 0, prec === null ? null : parseInt(prec, 10), arg, line);
  }
  return out;
}
function pad(s, flags, width, zeroPad) {
  if (s.length >= width) return s;
  const fill = width - s.length;
  if (flags.includes('-')) return s + ' '.repeat(fill);
  if (zeroPad && flags.includes('0')) {
    if (s[0] === '-' || s[0] === '+' || s[0] === ' ') return s[0] + '0'.repeat(fill) + s.slice(1);
    if (s.startsWith('0x') || s.startsWith('0X')) return s.slice(0, 2) + '0'.repeat(fill) + s.slice(2);
    return '0'.repeat(fill) + s;
  }
  return ' '.repeat(fill) + s;
}
function formatOne(interp, spec, flags, width, prec, arg, line) {
  const v = arg.v;
  switch (spec) {
    case 'd': case 'i': {
      let n = isPtr(v) ? v.offset : Math.trunc(v);
      let s = String(Math.abs(n));
      if (prec !== null) s = s.padStart(prec, '0');
      if (n < 0) s = '-' + s; else if (flags.includes('+')) s = '+' + s; else if (flags.includes(' ')) s = ' ' + s;
      return pad(s, flags, width, prec === null);
    }
    case 'u': {
      let s = String((isPtr(v) ? v.offset : Math.trunc(v)) >>> 0);
      if (prec !== null) s = s.padStart(prec, '0');
      return pad(s, flags, width, prec === null);
    }
    case 'x': case 'X': case 'o': {
      const n = (isPtr(v) ? v.offset : Math.trunc(v)) >>> 0;
      let s = spec === 'o' ? n.toString(8) : n.toString(16);
      if (spec === 'X') s = s.toUpperCase();
      if (prec !== null) s = s.padStart(prec, '0');
      if (flags.includes('#') && n !== 0) s = (spec === 'o' ? '0' : spec === 'x' ? '0x' : '0X') + s;
      return pad(s, flags, width, prec === null);
    }
    case 'f': case 'F': {
      const p = prec === null ? 6 : prec;
      let s = Number(v).toFixed(p);
      if (flags.includes('+') && !s.startsWith('-')) s = '+' + s;
      else if (flags.includes(' ') && !s.startsWith('-')) s = ' ' + s;
      return pad(s, flags, width, true);
    }
    case 'e': case 'E': {
      const p = prec === null ? 6 : prec;
      let s = Number(v).toExponential(p);
      if (spec === 'E') s = s.toUpperCase();
      if (flags.includes('+') && !s.startsWith('-')) s = '+' + s;
      return pad(s, flags, width, true);
    }
    case 'g': case 'G': {
      const p = prec === null ? 6 : (prec === 0 ? 1 : prec);
      let s = String(parseFloat(Number(v).toPrecision(p)));
      if (spec === 'G') s = s.toUpperCase();
      if (flags.includes('+') && !s.startsWith('-')) s = '+' + s;
      return pad(s, flags, width, true);
    }
    case 'c': {
      const s = String.fromCharCode((typeof v === 'number' ? v : 0) & 0xff);
      return pad(s, flags, width, false);
    }
    case 's': {
      let s = isPtr(v) ? interp.readString(v, line) : String(v);
      if (prec !== null) s = s.slice(0, prec);
      return pad(s, flags, width, false);
    }
    case 'p': {
      const s = isPtr(v) && v.block >= 0 ? '0x' + (0x1000 + v.block * 256 + v.offset * 4).toString(16) : '(nil)';
      return pad(s, flags, width, false);
    }
    default:
      return '%' + spec;
  }
}
function doScanf(interp, fmt, args, env, line) {
  let ai = 0, assigned = 0;
  const needInput = () => {
    throw new CError('Input শেষ হয়ে গেছে! নিচের Input বক্সে scanf-এর জন্য মান লিখে আবার Run করো। (Input finished — type values in the Input box below, then Run again.)', line);
  };
  for (let i = 0; i < fmt.length; i++) {
    const fc = fmt[i];
    if (/\s/.test(fc)) {
      while (interp.stdinPos < interp.stdin.length && /\s/.test(interp.stdin[interp.stdinPos])) interp.stdinPos++;
      continue;
    }
    if (fc !== '%') {
      if (interp.stdin[interp.stdinPos] === fc) interp.stdinPos++;
      continue;
    }
    if (fmt[i+1] === '%') { i++; if (interp.stdin[interp.stdinPos] === '%') interp.stdinPos++; continue; }
    let j = i + 1;
    let suppress = false;
    if (fmt[j] === '*') { suppress = true; j++; }
    let width = '';
    while (j < fmt.length && /[0-9]/.test(fmt[j])) width += fmt[j++];
    let length = '';
    while (j < fmt.length && 'hlLzjt'.includes(fmt[j])) length += fmt[j++];
    const spec = fmt[j]; i = j;
    if (!spec) break;
    let targetPtr = null, targetType = null;
    if (!suppress) {
      if (ai >= args.length) throw new CError('scanf: not enough arguments. Did you forget & before the variable? / scanf-এ & দিতে ভুলে গেছো?', line);
      const argNode = args[ai++];
      const arg = interp.evalExpr(argNode, env);
      if (!isPtr(arg.v)) throw new CError('scanf needs & before the variable, like scanf("%d", &n); / scanf-এ ভ্যারিয়েবলের আগে & দিতে হয়।', line);
      targetPtr = arg.v; targetType = elemType(arg.t);
    }
    const maxW = width ? parseInt(width, 10) : Infinity;
    if (spec === 'c') {
      if (interp.stdinPos >= interp.stdin.length) { if (assigned === 0) needInput(); break; }
      const count = width ? maxW : 1;
      for (let k = 0; k < count && interp.stdinPos < interp.stdin.length; k++) {
        const ch = interp.stdin.charCodeAt(interp.stdinPos++);
        if (!suppress) interp.writeCell(makePtr(targetPtr.block, targetPtr.offset + k), ch, line);
      }
      if (!suppress) assigned++;
      continue;
    }
    // all other specs skip whitespace
    while (interp.stdinPos < interp.stdin.length && /\s/.test(interp.stdin[interp.stdinPos])) interp.stdinPos++;
    if (interp.stdinPos >= interp.stdin.length) { if (assigned === 0) needInput(); break; }
    const rest = interp.stdin.slice(interp.stdinPos);
    if (spec === 's') {
      const m = rest.match(/^\S+/);
      if (!m) { if (assigned === 0) needInput(); break; }
      let word = m[0].slice(0, maxW === Infinity ? undefined : maxW);
      interp.stdinPos += word.length;
      if (!suppress) { interp.writeString(targetPtr, word, line); assigned++; }
      continue;
    }
    if (['d','i','u','x','X','o'].includes(spec)) {
      let m;
      if (spec === 'x' || spec === 'X') m = rest.match(/^[+-]?(0[xX])?[0-9a-fA-F]+/);
      else if (spec === 'o') m = rest.match(/^[+-]?[0-7]+/);
      else m = rest.match(/^[+-]?\d+/);
      if (!m) throw new CError('Input-এ সংখ্যা আশা করেছিলাম, কিন্তু পেলাম "' + rest.split(/\s/)[0] + '"। Input বক্স চেক করো। (Expected a number in the Input box.)', line);
      let text = m[0].slice(0, maxW === Infinity ? undefined : maxW);
      interp.stdinPos += text.length;
      let val;
      if (spec === 'x' || spec === 'X') val = parseInt(text, 16);
      else if (spec === 'o') val = parseInt(text, 8);
      else val = parseInt(text, 10);
      if (!suppress) { interp.writeCell(targetPtr, interp.convert(val, targetType), line); assigned++; }
      continue;
    }
    if (['f','e','E','g','G','a'].includes(spec)) {
      const m = rest.match(/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/);
      if (!m) throw new CError('Input-এ দশমিক সংখ্যা আশা করেছিলাম। Input বক্স চেক করো। (Expected a decimal number in the Input box.)', line);
      let text = m[0].slice(0, maxW === Infinity ? undefined : maxW);
      interp.stdinPos += text.length;
      if (!suppress) { interp.writeCell(targetPtr, interp.convert(parseFloat(text), targetType), line); assigned++; }
      continue;
    }
    if (spec === 'n') { if (!suppress) interp.writeCell(targetPtr, interp.stdinPos, line); continue; }
  }
  return assigned;
}

/* ---------------- Built-in library ---------------- */
function ev(interp, args, env, i) { return interp.evalExpr(args[i], env); }
function numArg(interp, args, env, i) { const r = ev(interp, args, env, i); return typeof r.v === 'number' ? r.v : 0; }
function ptrArg(interp, args, env, i, line) {
  const r = ev(interp, args, env, i);
  if (!isPtr(r.v)) throw new CError('Expected a string/pointer argument here.', line);
  return r.v;
}
function writeVirtualFile(open, s) {
  const c = open.file.content;
  if (open.mode.includes('a')) { open.file.content = c + s; open.pos = open.file.content.length; return; }
  open.file.content = c.slice(0, open.pos) + s + c.slice(open.pos + s.length);
  open.pos += s.length;
}
const BUILTINS = {
  printf(interp, args, env, line) {
    if (!args.length) throw new CError('printf needs a format string.', line);
    const fmt = interp.readString(ptrArg(interp, args, env, 0, line), line);
    const s = formatPrintf(interp, fmt, args.slice(1), env, line);
    interp.emit(s);
    return { v: s.length, t: T('int') };
  },
  fprintf(interp, args, env, line) {
    const fmt = interp.readString(ptrArg(interp, args, env, 1, line), line);
    const s = formatPrintf(interp, fmt, args.slice(2), env, line);
    const stream = ev(interp, args, env, 0).v;
    const open = isPtr(stream) ? interp.openFiles.get(stream.block) : null;
    if (open) writeVirtualFile(open, s); else interp.emit(s);
    return { v: s.length, t: T('int') };
  },
  sprintf(interp, args, env, line) {
    const dst = ptrArg(interp, args, env, 0, line);
    const fmt = interp.readString(ptrArg(interp, args, env, 1, line), line);
    const s = formatPrintf(interp, fmt, args.slice(2), env, line);
    interp.writeString(dst, s, line);
    return { v: s.length, t: T('int') };
  },
  snprintf(interp, args, env, line) {
    const dst = ptrArg(interp, args, env, 0, line);
    const n = Math.trunc(numArg(interp, args, env, 1));
    const fmt = interp.readString(ptrArg(interp, args, env, 2, line), line);
    const s = formatPrintf(interp, fmt, args.slice(3), env, line);
    if (n > 0) interp.writeString(dst, s.slice(0, n - 1), line);
    return { v: s.length, t: T('int') };
  },
  scanf(interp, args, env, line) {
    if (!args.length) throw new CError('scanf needs a format string.', line);
    const fmt = interp.readString(ptrArg(interp, args, env, 0, line), line);
    return { v: doScanf(interp, fmt, args.slice(1), env, line), t: T('int') };
  },
  puts(interp, args, env, line) {
    interp.emit(interp.readString(ptrArg(interp, args, env, 0, line), line) + '\n');
    return { v: 0, t: T('int') };
  },
  fputs(interp, args, env, line) {
    const s = interp.readString(ptrArg(interp, args, env, 0, line), line);
    const stream = args.length > 1 ? ev(interp, args, env, 1).v : null;
    const open = isPtr(stream) ? interp.openFiles.get(stream.block) : null;
    if (open) writeVirtualFile(open, s); else interp.emit(s);
    return { v: 0, t: T('int') };
  },
  putchar(interp, args, env) {
    const c = Math.trunc(numArg(interp, args, env, 0)) & 0xff;
    interp.emit(String.fromCharCode(c));
    return { v: c, t: T('int') };
  },
  getchar(interp) {
    if (interp.stdinPos >= interp.stdin.length) return { v: -1, t: T('int') };
    return { v: interp.stdin.charCodeAt(interp.stdinPos++), t: T('int') };
  },
  gets(interp, args, env, line) {
    const dst = ptrArg(interp, args, env, 0, line);
    if (interp.stdinPos >= interp.stdin.length) return { v: NULL_PTR, t: ptrTo(T('char')) };
    let end = interp.stdin.indexOf('\n', interp.stdinPos);
    if (end < 0) end = interp.stdin.length;
    const s = interp.stdin.slice(interp.stdinPos, end);
    interp.stdinPos = end + 1;
    interp.writeString(dst, s, line);
    return { v: dst, t: ptrTo(T('char')) };
  },
  fgets(interp, args, env, line) {
    const dst = ptrArg(interp, args, env, 0, line);
    const n = Math.trunc(numArg(interp, args, env, 1));
    const stream = args.length > 2 ? ev(interp, args, env, 2).v : null;
    const open = isPtr(stream) ? interp.openFiles.get(stream.block) : null;
    if (open) {
      const content = open.file.content;
      if (open.pos >= content.length) return { v: NULL_PTR, t: ptrTo(T('char')) };
      let end = content.indexOf('\n', open.pos);
      end = end < 0 ? content.length : end + 1;
      const s = content.slice(open.pos, Math.min(end, open.pos + Math.max(0, n - 1)));
      open.pos += s.length;
      interp.writeString(dst, s, line);
      return { v: dst, t: ptrTo(T('char')) };
    }
    if (interp.stdinPos >= interp.stdin.length) return { v: NULL_PTR, t: ptrTo(T('char')) };
    let end = interp.stdin.indexOf('\n', interp.stdinPos);
    end = end < 0 ? interp.stdin.length : end + 1;
    let s = interp.stdin.slice(interp.stdinPos, Math.min(end, interp.stdinPos + Math.max(0, n - 1)));
    interp.stdinPos += s.length;
    interp.writeString(dst, s, line);
    return { v: dst, t: ptrTo(T('char')) };
  },
  fopen(interp, args, env, line) {
    const name = interp.readString(ptrArg(interp, args, env, 0, line), line);
    const mode = interp.readString(ptrArg(interp, args, env, 1, line), line);
    let file = interp.vfiles.get(name);
    if (mode.includes('w')) { file = { content: '' }; interp.vfiles.set(name, file); }
    else if (mode.includes('a')) { if (!file) { file = { content: '' }; interp.vfiles.set(name, file); } }
    else if (!file) return { v: NULL_PTR, t: T('void', { ptr: 1 }) }; // "r" on missing file -> NULL
    const block = interp.alloc(1);
    interp.openFiles.set(block, { file, mode, pos: mode.includes('a') ? file.content.length : 0 });
    return { v: makePtr(block, 0), t: T('void', { ptr: 1 }) };
  },
  fclose(interp, args, env, line) {
    const stream = ev(interp, args, env, 0).v;
    if (isPtr(stream)) interp.openFiles.delete(stream.block);
    return { v: 0, t: T('int') };
  },
  fscanf(interp, args, env, line) {
    const stream = ev(interp, args, env, 0).v;
    const open = isPtr(stream) ? interp.openFiles.get(stream.block) : null;
    const fmt = interp.readString(ptrArg(interp, args, env, 1, line), line);
    if (!open) return { v: doScanf(interp, fmt, args.slice(2), env, line), t: T('int') };
    const savedText = interp.stdin, savedPos = interp.stdinPos;
    interp.stdin = open.file.content; interp.stdinPos = open.pos;
    try {
      const r = doScanf(interp, fmt, args.slice(2), env, line);
      open.pos = interp.stdinPos;
      return { v: r, t: T('int') };
    } finally { interp.stdin = savedText; interp.stdinPos = savedPos; }
  },
  fgetc(interp, args, env, line) {
    const stream = ev(interp, args, env, 0).v;
    const open = isPtr(stream) ? interp.openFiles.get(stream.block) : null;
    if (!open) return BUILTINS.getchar(interp, args, env, line);
    if (open.pos >= open.file.content.length) return { v: -1, t: T('int') };
    return { v: open.file.content.charCodeAt(open.pos++), t: T('int') };
  },
  fputc(interp, args, env, line) {
    const c = Math.trunc(numArg(interp, args, env, 0)) & 0xff;
    const stream = args.length > 1 ? ev(interp, args, env, 1).v : null;
    const open = isPtr(stream) ? interp.openFiles.get(stream.block) : null;
    if (open) writeVirtualFile(open, String.fromCharCode(c)); else interp.emit(String.fromCharCode(c));
    return { v: c, t: T('int') };
  },
  feof(interp, args, env, line) {
    const stream = ev(interp, args, env, 0).v;
    const open = isPtr(stream) ? interp.openFiles.get(stream.block) : null;
    return { v: open && open.pos >= open.file.content.length ? 1 : 0, t: T('int') };
  },
  rewind(interp, args, env, line) {
    const stream = ev(interp, args, env, 0).v;
    const open = isPtr(stream) ? interp.openFiles.get(stream.block) : null;
    if (open) open.pos = 0;
    return { v: 0, t: T('void') };
  },
  strlen(interp, args, env, line) { return { v: interp.readString(ptrArg(interp, args, env, 0, line), line).length, t: T('long', { unsigned: true }) }; },
  strcpy(interp, args, env, line) {
    const dst = ptrArg(interp, args, env, 0, line);
    const s = interp.readString(ptrArg(interp, args, env, 1, line), line);
    interp.writeString(dst, s, line);
    return { v: dst, t: ptrTo(T('char')) };
  },
  strncpy(interp, args, env, line) {
    const dst = ptrArg(interp, args, env, 0, line);
    const s = interp.readString(ptrArg(interp, args, env, 1, line), line);
    const n = Math.trunc(numArg(interp, args, env, 2));
    for (let i = 0; i < n; i++) interp.writeCell(makePtr(dst.block, dst.offset + i), i < s.length ? s.charCodeAt(i) : 0, line);
    return { v: dst, t: ptrTo(T('char')) };
  },
  strcat(interp, args, env, line) {
    const dst = ptrArg(interp, args, env, 0, line);
    const cur = interp.readString(dst, line);
    const s = interp.readString(ptrArg(interp, args, env, 1, line), line);
    interp.writeString(dst, cur + s, line);
    return { v: dst, t: ptrTo(T('char')) };
  },
  strncat(interp, args, env, line) {
    const dst = ptrArg(interp, args, env, 0, line);
    const cur = interp.readString(dst, line);
    const s = interp.readString(ptrArg(interp, args, env, 1, line), line);
    const n = Math.trunc(numArg(interp, args, env, 2));
    interp.writeString(dst, cur + s.slice(0, n), line);
    return { v: dst, t: ptrTo(T('char')) };
  },
  strcmp(interp, args, env, line) {
    const a = interp.readString(ptrArg(interp, args, env, 0, line), line);
    const b = interp.readString(ptrArg(interp, args, env, 1, line), line);
    for (let i = 0; i <= Math.max(a.length, b.length); i++) {
      const ca = i < a.length ? a.charCodeAt(i) : 0, cb = i < b.length ? b.charCodeAt(i) : 0;
      if (ca !== cb) return { v: ca - cb, t: T('int') };
      if (ca === 0) break;
    }
    return { v: 0, t: T('int') };
  },
  strncmp(interp, args, env, line) {
    const a = interp.readString(ptrArg(interp, args, env, 0, line), line);
    const b = interp.readString(ptrArg(interp, args, env, 1, line), line);
    const n = Math.trunc(numArg(interp, args, env, 2));
    for (let i = 0; i < n; i++) {
      const ca = i < a.length ? a.charCodeAt(i) : 0, cb = i < b.length ? b.charCodeAt(i) : 0;
      if (ca !== cb) return { v: ca - cb, t: T('int') };
      if (ca === 0) break;
    }
    return { v: 0, t: T('int') };
  },
  strrev(interp, args, env, line) {
    const dst = ptrArg(interp, args, env, 0, line);
    const s = interp.readString(dst, line).split('').reverse().join('');
    interp.writeString(dst, s, line);
    return { v: dst, t: ptrTo(T('char')) };
  },
  strchr(interp, args, env, line) {
    const p = ptrArg(interp, args, env, 0, line);
    const s = interp.readString(p, line);
    const idx = s.indexOf(String.fromCharCode(Math.trunc(numArg(interp, args, env, 1)) & 0xff));
    return { v: idx < 0 ? NULL_PTR : makePtr(p.block, p.offset + idx), t: ptrTo(T('char')) };
  },
  strstr(interp, args, env, line) {
    const p = ptrArg(interp, args, env, 0, line);
    const s = interp.readString(p, line);
    const sub = interp.readString(ptrArg(interp, args, env, 1, line), line);
    const idx = s.indexOf(sub);
    return { v: idx < 0 ? NULL_PTR : makePtr(p.block, p.offset + idx), t: ptrTo(T('char')) };
  },
  abs(interp, args, env) { return { v: Math.abs(Math.trunc(numArg(interp, args, env, 0))), t: T('int') }; },
  labs(interp, args, env) { return { v: Math.abs(Math.trunc(numArg(interp, args, env, 0))), t: T('long') }; },
  fabs(interp, args, env) { return { v: Math.abs(numArg(interp, args, env, 0)), t: T('double') }; },
  sqrt(interp, args, env) { return { v: Math.sqrt(numArg(interp, args, env, 0)), t: T('double') }; },
  pow(interp, args, env) { return { v: Math.pow(numArg(interp, args, env, 0), numArg(interp, args, env, 1)), t: T('double') }; },
  floor(interp, args, env) { return { v: Math.floor(numArg(interp, args, env, 0)), t: T('double') }; },
  ceil(interp, args, env) { return { v: Math.ceil(numArg(interp, args, env, 0)), t: T('double') }; },
  round(interp, args, env) { return { v: Math.round(numArg(interp, args, env, 0)), t: T('double') }; },
  sin(interp, args, env) { return { v: Math.sin(numArg(interp, args, env, 0)), t: T('double') }; },
  cos(interp, args, env) { return { v: Math.cos(numArg(interp, args, env, 0)), t: T('double') }; },
  tan(interp, args, env) { return { v: Math.tan(numArg(interp, args, env, 0)), t: T('double') }; },
  log(interp, args, env) { return { v: Math.log(numArg(interp, args, env, 0)), t: T('double') }; },
  log10(interp, args, env) { return { v: Math.log10(numArg(interp, args, env, 0)), t: T('double') }; },
  exp(interp, args, env) { return { v: Math.exp(numArg(interp, args, env, 0)), t: T('double') }; },
  fmod(interp, args, env) { return { v: numArg(interp, args, env, 0) % numArg(interp, args, env, 1), t: T('double') }; },
  rand(interp) {
    interp.randState = (interp.randState * 1103515245 + 12345) & 0x7fffffff;
    return { v: interp.randState % 32768, t: T('int') };
  },
  srand(interp, args, env) { interp.randState = Math.trunc(numArg(interp, args, env, 0)) || 1; return { v: 0, t: T('void') }; },
  malloc(interp, args, env) {
    const bytes = Math.trunc(numArg(interp, args, env, 0));
    if (bytes <= 0) return { v: NULL_PTR, t: T('void', { ptr: 1 }) };
    const id = interp.alloc(bytes); // one cell per byte: plenty for course programs
    return { v: makePtr(id, 0), t: T('void', { ptr: 1 }) };
  },
  calloc(interp, args, env) {
    const n = Math.trunc(numArg(interp, args, env, 0)) * Math.trunc(numArg(interp, args, env, 1));
    if (n <= 0) return { v: NULL_PTR, t: T('void', { ptr: 1 }) };
    return { v: makePtr(interp.alloc(n), 0), t: T('void', { ptr: 1 }) };
  },
  realloc(interp, args, env, line) {
    const old = ev(interp, args, env, 0).v;
    const bytes = Math.trunc(numArg(interp, args, env, 1));
    const id = interp.alloc(Math.max(1, bytes));
    if (isPtr(old) && old.block >= 0) {
      const ob = interp.blocks[old.block];
      const nb = interp.blocks[id];
      for (let i = 0; i < Math.min(ob.cells.length - old.offset, nb.cells.length); i++) nb.cells[i] = ob.cells[old.offset + i];
      ob.freed = true;
    }
    return { v: makePtr(id, 0), t: T('void', { ptr: 1 }) };
  },
  free(interp, args, env) {
    const p = ev(interp, args, env, 0).v;
    if (isPtr(p) && p.block >= 0 && interp.blocks[p.block]) interp.blocks[p.block].freed = true;
    return { v: 0, t: T('void') };
  },
  exit(interp, args, env) { throw new ExitSignal(args.length ? Math.trunc(numArg(interp, args, env, 0)) : 0); },
  atoi(interp, args, env, line) { return { v: parseInt(interp.readString(ptrArg(interp, args, env, 0, line), line), 10) || 0, t: T('int') }; },
  atof(interp, args, env, line) { return { v: parseFloat(interp.readString(ptrArg(interp, args, env, 0, line), line)) || 0, t: T('double') }; },
  isdigit(interp, args, env) { const c = numArg(interp, args, env, 0); return { v: c >= 48 && c <= 57 ? 1 : 0, t: T('int') }; },
  isalpha(interp, args, env) { const c = numArg(interp, args, env, 0); return { v: (c >= 65 && c <= 90) || (c >= 97 && c <= 122) ? 1 : 0, t: T('int') }; },
  isupper(interp, args, env) { const c = numArg(interp, args, env, 0); return { v: c >= 65 && c <= 90 ? 1 : 0, t: T('int') }; },
  islower(interp, args, env) { const c = numArg(interp, args, env, 0); return { v: c >= 97 && c <= 122 ? 1 : 0, t: T('int') }; },
  isspace(interp, args, env) { const c = numArg(interp, args, env, 0); return { v: [9,10,11,12,13,32].includes(Math.trunc(c)) ? 1 : 0, t: T('int') }; },
  isalnum(interp, args, env) { const c = numArg(interp, args, env, 0); return { v: ((c>=48&&c<=57)||(c>=65&&c<=90)||(c>=97&&c<=122)) ? 1 : 0, t: T('int') }; },
  toupper(interp, args, env) { const c = Math.trunc(numArg(interp, args, env, 0)); return { v: c >= 97 && c <= 122 ? c - 32 : c, t: T('int') }; },
  tolower(interp, args, env) { const c = Math.trunc(numArg(interp, args, env, 0)); return { v: c >= 65 && c <= 90 ? c + 32 : c, t: T('int') }; },
  time(interp) { return { v: Math.floor(Date.now() / 1000), t: T('long') }; },
  fflush() { return { v: 0, t: T('int') }; },
  system() { return { v: 0, t: T('int') }; },
};

/* ---------------- Entry point ---------------- */
function runC(source, stdinText) {
  const start = Date.now();
  let interp = null;
  try {
    const { code, defines } = preprocess(String(source || ''));
    const toks = lex(code, defines);
    const parser = new Parser(toks);
    const program = parser.parseProgram();
    interp = new Interp(parser, stdinText);
    for (const item of program) {
      if (item.kind === 'funcdef') interp.functions.set(item.name, item);
    }
    const globalEnv = [new Map()];
    for (const item of program) {
      if (item.kind === 'globaldecl') for (const d of item.decls) interp.execDecl(d, globalEnv, true);
    }
    if (!interp.functions.has('main')) {
      throw new CError('No main() function found. Every C program needs int main() { ... }. / main() ফাংশন পাওয়া যায়নি।', 1);
    }
    let exitCode = 0;
    try {
      const r = interp.evalCall({ kind: 'call', func: { kind: 'id', name: 'main', line: 1 }, args: [], line: 1 }, globalEnv);
      exitCode = typeof r.v === 'number' ? Math.trunc(r.v) : 0;
    } catch (e) {
      if (e instanceof ExitSignal) exitCode = e.code;
      else throw e;
    }
    return { output: interp.output, exitCode, error: null, timeMs: Date.now() - start };
  } catch (e) {
    if (e instanceof ExitSignal) return { output: interp ? interp.output : '', exitCode: e.code, error: null, timeMs: Date.now() - start };
    if (e && e.isCError) return { output: interp ? interp.output : '', exitCode: 1, error: { line: e.line || 0, message: e.message }, timeMs: Date.now() - start };
    return { output: interp ? interp.output : '', exitCode: 1, error: { line: 0, message: 'Internal error: ' + (e && e.message ? e.message : String(e)) }, timeMs: Date.now() - start };
  }
}

const api = { runC };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
global.JellyC = api;
})(typeof window !== 'undefined' ? window : globalThis);
