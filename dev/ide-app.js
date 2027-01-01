'use strict';
const $ = id => document.getElementById(id);
const editor = $('editor'), hl = $('hl'), hlCode = $('hlCode');

/* ---------- practice examples ---------- */
const EXAMPLES = [
 { file:'hello.c', title:'👋 Hello World', desc:'প্রথম প্রোগ্রাম — printf', stdin:'',
   code:'#include <stdio.h>\n\nint main() {\n    printf("Hello, Jellyfish!\\n");\n    printf("Ami C programming shikhchi.\\n");\n    return 0;\n}\n' },
 { file:'variables.c', title:'📦 Variables & printf', desc:'int, float, char — %d %f %c', stdin:'',
   code:'#include <stdio.h>\n\nint main() {\n    int age = 20;\n    float cgpa = 3.75;\n    char grade = \'A\';\n\n    printf("Age = %d\\n", age);\n    printf("CGPA = %.2f\\n", cgpa);\n    printf("Grade = %c\\n", grade);\n    printf("Age + 5 = %d\\n", age + 5);\n    return 0;\n}\n' },
 { file:'scanf_sum.c', title:'⌨️ scanf Input', desc:'ইনপুট নিয়ে যোগ — INPUT বক্সে 10 20', stdin:'10 20',
   code:'#include <stdio.h>\n\nint main() {\n    int a, b;\n    printf("Enter two numbers: ");\n    scanf("%d %d", &a, &b);\n    printf("Sum = %d\\n", a + b);\n    printf("Product = %d\\n", a * b);\n    return 0;\n}\n' },
 { file:'grade.c', title:'🎓 If-Else Grade', desc:'marks অনুযায়ী grade — INPUT: 85', stdin:'85',
   code:'#include <stdio.h>\n\nint main() {\n    int marks;\n    printf("Enter marks: ");\n    scanf("%d", &marks);\n\n    if (marks >= 80) {\n        printf("Grade: A+\\n");\n    } else if (marks >= 70) {\n        printf("Grade: A\\n");\n    } else if (marks >= 60) {\n        printf("Grade: A-\\n");\n    } else if (marks >= 50) {\n        printf("Grade: B\\n");\n    } else if (marks >= 40) {\n        printf("Grade: C\\n");\n    } else {\n        printf("Grade: F (fail)\\n");\n    }\n    return 0;\n}\n' },
 { file:'loop_sum.c', title:'🔁 For Loop Sum', desc:'1 থেকে 100 পর্যন্ত যোগফল', stdin:'',
   code:'#include <stdio.h>\n\nint main() {\n    int sum = 0;\n    for (int i = 1; i <= 100; i++) {\n        sum = sum + i;\n    }\n    printf("Sum 1..100 = %d\\n", sum);\n\n    // while loop diyeo same kaj\n    int j = 1, sum2 = 0;\n    while (j <= 10) {\n        sum2 += j;\n        j++;\n    }\n    printf("Sum 1..10 = %d\\n", sum2);\n    return 0;\n}\n' },
 { file:'star_pattern.c', title:'⭐ Star Pattern', desc:'nested loop দিয়ে প্যাটার্ন', stdin:'',
   code:'#include <stdio.h>\n\nint main() {\n    int n = 5;\n    for (int i = 1; i <= n; i++) {\n        for (int j = 1; j <= i; j++) {\n            printf("*");\n        }\n        printf("\\n");\n    }\n    return 0;\n}\n' },
 { file:'array_max.c', title:'📊 Array Max', desc:'array-র সবচেয়ে বড় সংখ্যা', stdin:'',
   code:'#include <stdio.h>\n\nint main() {\n    int a[5] = {3, 9, 2, 7, 5};\n    int max = a[0];\n\n    for (int i = 1; i < 5; i++) {\n        if (a[i] > max) {\n            max = a[i];\n        }\n    }\n    printf("Max = %d\\n", max);\n    return 0;\n}\n' },
 { file:'string_reverse.c', title:'🔤 String Reverse', desc:'strlen + char array', stdin:'',
   code:'#include <stdio.h>\n#include <string.h>\n\nint main() {\n    char s[] = "jellyfish";\n    int n = strlen(s);\n\n    printf("Original: %s\\n", s);\n    printf("Length: %d\\n", n);\n    printf("Reverse: ");\n    for (int i = n - 1; i >= 0; i--) {\n        printf("%c", s[i]);\n    }\n    printf("\\n");\n    return 0;\n}\n' },
 { file:'factorial.c', title:'🧮 Function Factorial', desc:'নিজের function বানানো', stdin:'',
   code:'#include <stdio.h>\n\nint factorial(int n) {\n    int result = 1;\n    for (int i = 2; i <= n; i++) {\n        result = result * i;\n    }\n    return result;\n}\n\nint main() {\n    printf("5! = %d\\n", factorial(5));\n    printf("7! = %d\\n", factorial(7));\n    return 0;\n}\n' },
 { file:'fibonacci.c', title:'🌀 Recursion Fibonacci', desc:'function নিজেকে call করে', stdin:'',
   code:'#include <stdio.h>\n\nint fib(int n) {\n    if (n < 2) {\n        return n;   // base case\n    }\n    return fib(n - 1) + fib(n - 2);\n}\n\nint main() {\n    for (int i = 0; i < 10; i++) {\n        printf("%d ", fib(i));\n    }\n    printf("\\n");\n    return 0;\n}\n' },
 { file:'pointer_swap.c', title:'👉 Pointer Swap', desc:'pointer দিয়ে মান বদল', stdin:'',
   code:'#include <stdio.h>\n\nvoid swap(int *a, int *b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}\n\nint main() {\n    int x = 5, y = 9;\n    printf("Before: x=%d y=%d\\n", x, y);\n    swap(&x, &y);\n    printf("After:  x=%d y=%d\\n", x, y);\n    return 0;\n}\n' },
 { file:'struct_student.c', title:'🏫 Struct Student', desc:'struct দিয়ে student তথ্য', stdin:'',
   code:'#include <stdio.h>\n#include <string.h>\n\nstruct Student {\n    char name[20];\n    int roll;\n    float cgpa;\n};\n\nint main() {\n    struct Student s;\n    strcpy(s.name, "Rahim");\n    s.roll = 101;\n    s.cgpa = 3.75;\n\n    printf("Name: %s\\n", s.name);\n    printf("Roll: %d\\n", s.roll);\n    printf("CGPA: %.2f\\n", s.cgpa);\n    return 0;\n}\n' },
 { file:'prime.c', title:'🔢 Prime Check', desc:'সংখ্যা prime কিনা — INPUT: 17', stdin:'17',
   code:'#include <stdio.h>\n\nint main() {\n    int n, isPrime = 1;\n    printf("Enter a number: ");\n    scanf("%d", &n);\n\n    if (n < 2) {\n        isPrime = 0;\n    }\n    for (int i = 2; i < n; i++) {\n        if (n % i == 0) {\n            isPrime = 0;\n            break;\n        }\n    }\n\n    if (isPrime) {\n        printf("%d is a prime number\\n", n);\n    } else {\n        printf("%d is not prime\\n", n);\n    }\n    return 0;\n}\n' },
 { file:'calculator.c', title:'🧮 Switch Calculator', desc:'switch-case — INPUT: 10 * 4', stdin:'10 * 4',
   code:'#include <stdio.h>\n\nint main() {\n    int a, b;\n    char op;\n    printf("Enter: number operator number\\n");\n    scanf("%d %c %d", &a, &op, &b);\n\n    switch (op) {\n        case \'+\':\n            printf("Result = %d\\n", a + b);\n            break;\n        case \'-\':\n            printf("Result = %d\\n", a - b);\n            break;\n        case \'*\':\n            printf("Result = %d\\n", a * b);\n            break;\n        case \'/\':\n            if (b != 0) {\n                printf("Result = %d\\n", a / b);\n            } else {\n                printf("Cannot divide by zero!\\n");\n            }\n            break;\n        default:\n            printf("Invalid operator\\n");\n    }\n    return 0;\n}\n' },
];

/* ---------- state ---------- */
const LS_FILES = 'jellycode.files.v1', LS_SET = 'jellycode.settings.v1';
let files = {};        // name -> code
let openTabs = [];     // names
let active = null;
let settings = { font: 14, wrap: false, stdin: '', sidebar: true, panel: 'explorer' };
let errorLine = 0;

function loadState() {
  try {
    const f = JSON.parse(localStorage.getItem(LS_FILES) || 'null');
    if (f && f.files && Object.keys(f.files).length) {
      files = f.files; openTabs = (f.openTabs || []).filter(n => files[n] !== undefined);
      active = f.active && files[f.active] !== undefined ? f.active : Object.keys(files)[0];
      if (!openTabs.includes(active)) openTabs.push(active);
    }
    const s = JSON.parse(localStorage.getItem(LS_SET) || 'null');
    if (s) settings = Object.assign(settings, s);
  } catch (e) { /* fresh start */ }
  if (!active) {
    files = { 'main.c': EXAMPLES[0].code };
    openTabs = ['main.c']; active = 'main.c';
  }
}
let saveTimer = null;
function saveState() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(LS_FILES, JSON.stringify({ files, openTabs, active }));
      localStorage.setItem(LS_SET, JSON.stringify(settings));
    } catch (e) {}
  }, 250);
}
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2400);
}
function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

/* ---------- syntax highlighting ---------- */
const KW = new Set(['if','else','for','while','do','switch','case','default','break','continue','return','sizeof','struct','typedef','enum','union','goto','static','const','extern','volatile','register','auto','inline','signed']);
const TYPES = new Set(['int','float','double','char','void','long','short','unsigned','bool','_Bool','size_t','FILE']);
const CONSTS = new Set(['NULL','EOF','true','false','stdin','stdout','stderr','RAND_MAX','M_PI']);
function highlight(code) {
  let out = '', i = 0, depth = 0;
  const n = code.length;
  let lineStart = true;
  while (i < n) {
    const c = code[i];
    if (c === '\n') { out += '\n'; i++; lineStart = true; continue; }
    if (lineStart && c === '#') {
      let j = i; while (j < n && code[j] !== '\n') j++;
      out += '<span class="tok-pre">' + esc(code.slice(i, j)) + '</span>'; i = j; continue;
    }
    if (c !== ' ' && c !== '\t' && c !== '\r') lineStart = false;
    if (c === '/' && code[i+1] === '/') {
      let j = i; while (j < n && code[j] !== '\n') j++;
      out += '<span class="tok-com">' + esc(code.slice(i, j)) + '</span>'; i = j; continue;
    }
    if (c === '/' && code[i+1] === '*') {
      let j = code.indexOf('*/', i + 2); j = j < 0 ? n : j + 2;
      out += '<span class="tok-com">' + esc(code.slice(i, j)) + '</span>'; i = j; continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && code[j] !== c && code[j] !== '\n') { if (code[j] === '\\') j++; j++; }
      if (j < n && code[j] === c) j++;
      out += '<span class="' + (c === '"' ? 'tok-str' : 'tok-char') + '">' + esc(code.slice(i, j)) + '</span>'; i = j; continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(code[i+1] || ''))) {
      let j = i;
      if (c === '0' && (code[i+1] === 'x' || code[i+1] === 'X')) { j = i + 2; while (j < n && /[0-9a-fA-F]/.test(code[j])) j++; }
      else { while (j < n && /[0-9a-fA-FxX._eE+-]/.test(code[j]) && !( (code[j]==='+'||code[j]==='-') && !/[eE]/.test(code[j-1]) )) j++; }
      while (j < n && /[uUlLfF]/.test(code[j])) j++;
      out += '<span class="tok-num">' + esc(code.slice(i, j)) + '</span>'; i = j; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i; while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++;
      const word = code.slice(i, j);
      let k = j; while (k < n && (code[k] === ' ' || code[k] === '\t')) k++;
      let cls = null;
      if (KW.has(word)) cls = 'tok-kw';
      else if (TYPES.has(word)) cls = 'tok-type';
      else if (CONSTS.has(word)) cls = 'tok-const';
      else if (code[k] === '(') cls = 'tok-fn';
      out += cls ? '<span class="' + cls + '">' + esc(word) + '</span>' : esc(word);
      i = j; continue;
    }
    if ('()[]{}'.includes(c)) {
      if ('([{'.includes(c)) { out += '<span class="br' + (depth % 3) + '">' + c + '</span>'; depth++; }
      else { depth = Math.max(0, depth - 1); out += '<span class="br' + (depth % 3) + '">' + c + '</span>'; }
      i++; continue;
    }
    out += esc(c); i++;
  }
  return out + '\n';
}

/* ---------- editor rendering ---------- */
function lineHeightPx() { return settings.font * 1.55; }
function currentLineCol() {
  const pos = editor.selectionStart;
  const before = editor.value.slice(0, pos);
  const line = before.split('\n').length;
  const col = pos - before.lastIndexOf('\n');
  return { line, col };
}
function renderEditor() {
  const code = editor.value;
  hlCode.innerHTML = highlight(code);
  const lines = code.split('\n').length;
  const { line } = currentLineCol();
  let g = '';
  for (let i = 1; i <= lines; i++) {
    g += '<div class="' + (i === errorLine ? 'err' : i === line ? 'cur' : '') + '">' + i + '</div>';
  }
  $('gutterInner').innerHTML = g;
  $('miniPre').textContent = code;
  syncScroll();
  updateStatus();
  updateBreadcrumbFn();
}
function syncScroll() {
  hl.scrollTop = editor.scrollTop; hl.scrollLeft = editor.scrollLeft;
  $('gutterInner').style.transform = 'translateY(' + (-editor.scrollTop) + 'px)';
  const { line } = currentLineCol();
  const top = 12 + (line - 1) * lineHeightPx() - editor.scrollTop;
  const hi = $('lineHi');
  hi.style.top = top + 'px'; hi.style.height = lineHeightPx() + 'px';
  const el = $('errLine');
  if (errorLine > 0) {
    el.style.display = 'block';
    el.style.top = (12 + (errorLine - 1) * lineHeightPx() - editor.scrollTop) + 'px';
    el.style.height = lineHeightPx() + 'px';
  } else el.style.display = 'none';
  // minimap viewport
  const mv = $('miniView'), mm = $('minimap');
  if (mm.clientHeight && editor.scrollHeight > 0) {
    const ratio = mm.clientHeight / editor.scrollHeight;
    mv.style.top = (editor.scrollTop * ratio) + 'px';
    mv.style.height = Math.max(18, editor.clientHeight * ratio) + 'px';
  }
}
function updateStatus() {
  const { line, col } = currentLineCol();
  $('stPos').textContent = 'Ln ' + line + ', Col ' + col;
  $('stFont').textContent = settings.font + 'px';
}
function updateBreadcrumbFn() {
  const before = editor.value.slice(0, editor.selectionStart);
  const m = [...before.matchAll(/^[A-Za-z_][\w\s\*]*?\b([A-Za-z_]\w*)\s*\([^;{}]*\)\s*\{/gm)];
  $('crumbFn').textContent = m.length ? m[m.length - 1][1] + '()' : 'main()';
}
function setCode(code, keepCursor) {
  const pos = editor.selectionStart;
  editor.value = code;
  if (keepCursor) editor.selectionStart = editor.selectionEnd = Math.min(pos, code.length);
  files[active] = code;
  renderEditor(); saveState();
}
function insertAtCursor(text, cursorBack) {
  const s = editor.selectionStart, e = editor.selectionEnd;
  editor.setRangeText(text, s, e, 'end');
  if (cursorBack) editor.selectionStart = editor.selectionEnd = editor.selectionStart - cursorBack;
  files[active] = editor.value;
  renderEditor(); saveState();
  editor.focus();
}

/* ---------- files / tabs / sidebar ---------- */
function renderFiles() {
  const list = $('fileList'); list.innerHTML = '';
  Object.keys(files).sort().forEach(name => {
    const div = document.createElement('div');
    div.className = 'fitem' + (name === active ? ' active' : '');
    div.innerHTML = '<span class="cicon">C</span><span class="fname"></span>' +
      '<span class="fops"><button data-op="rename" title="Rename">✏️</button><button data-op="del" title="Delete">🗑</button></span>';
    div.querySelector('.fname').textContent = name;
    div.addEventListener('click', ev => {
      const op = ev.target.dataset && ev.target.dataset.op;
      if (op === 'rename') { ev.stopPropagation(); renameFile(name); return; }
      if (op === 'del') { ev.stopPropagation(); deleteFile(name); return; }
      openFile(name);
      if (window.innerWidth <= 820) toggleSidebar(false);
    });
    list.appendChild(div);
  });
  const tabs = $('tabs'); tabs.innerHTML = '';
  openTabs.forEach(name => {
    const tab = document.createElement('div');
    tab.className = 'tab' + (name === active ? ' active' : '');
    tab.innerHTML = '<span class="cicon">C</span><span class="tname"></span><button class="x" title="Close">✕</button>';
    tab.querySelector('.tname').textContent = name;
    tab.addEventListener('click', ev => {
      if (ev.target.classList.contains('x')) { ev.stopPropagation(); closeTab(name); return; }
      openFile(name);
    });
    tabs.appendChild(tab);
  });
  $('titleFile').textContent = '— ' + active;
  $('crumbFile').textContent = active;
  document.title = active + ' — JellyCode C Studio 🪼';
}
function openFile(name) {
  if (files[name] === undefined) return;
  active = name;
  if (!openTabs.includes(name)) openTabs.push(name);
  errorLine = 0;
  editor.value = files[name];
  editor.scrollTop = 0;
  renderFiles(); renderEditor(); saveState();
}
function closeTab(name) {
  openTabs = openTabs.filter(n => n !== name);
  if (active === name) {
    if (openTabs.length) { openFile(openTabs[openTabs.length - 1]); return; }
    const first = Object.keys(files)[0];
    if (first) { openFile(first); return; }
  }
  renderFiles(); saveState();
}
function uniqueName(base) {
  if (files[base] === undefined) return base;
  const dot = base.lastIndexOf('.');
  const stem = dot > 0 ? base.slice(0, dot) : base, ext = dot > 0 ? base.slice(dot) : '.c';
  let i = 2;
  while (files[stem + i + ext] !== undefined) i++;
  return stem + i + ext;
}
function newFile() {
  let name = prompt('নতুন ফাইলের নাম দাও (যেমন: practice.c)', 'practice.c');
  if (!name) return;
  name = name.trim().replace(/[^\w.\- ]/g, '');
  if (!name) return;
  if (!/\.(c|h)$/i.test(name)) name += '.c';
  if (files[name] !== undefined) { toast('⚠️ এই নামে ফাইল already আছে'); openFile(name); return; }
  files[name] = '#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}\n';
  openFile(name);
  toast('📄 ' + name + ' তৈরি হয়েছে');
}
function renameFile(name) {
  let nn = prompt('নতুন নাম দাও:', name);
  if (!nn) return;
  nn = nn.trim().replace(/[^\w.\- ]/g, '');
  if (!nn || nn === name) return;
  if (!/\.(c|h)$/i.test(nn)) nn += '.c';
  if (files[nn] !== undefined) { toast('⚠️ এই নামে ফাইল already আছে'); return; }
  files[nn] = files[name]; delete files[name];
  openTabs = openTabs.map(n => n === name ? nn : n);
  if (active === name) active = nn;
  renderFiles(); saveState();
  toast('✏️ নাম বদলে ' + nn + ' হয়েছে');
}
function deleteFile(name) {
  if (Object.keys(files).length <= 1) { toast('⚠️ শেষ ফাইলটা delete করা যাবে না'); return; }
  if (!confirm(name + ' delete করবে?')) return;
  delete files[name];
  openTabs = openTabs.filter(n => n !== name);
  if (active === name) { active = openTabs[openTabs.length - 1] || Object.keys(files)[0]; openFile(active); }
  else { renderFiles(); saveState(); }
  toast('🗑 ' + name + ' delete হয়েছে');
}
function renderExamples() {
  const list = $('exampleList'); list.innerHTML = '';
  EXAMPLES.forEach(ex => {
    const div = document.createElement('div');
    div.className = 'exitem';
    div.innerHTML = '<div class="t"></div><div class="d"></div>';
    div.querySelector('.t').textContent = ex.title;
    div.querySelector('.d').textContent = ex.desc + '  ·  ' + ex.file;
    div.addEventListener('click', () => {
      if (files[ex.file] === undefined) files[ex.file] = ex.code;
      openFile(ex.file);
      if (ex.stdin) { $('stdinBox').value = ex.stdin; settings.stdin = ex.stdin; saveState(); }
      toast('📚 ' + ex.file + ' খুলেছে — ▶ Run চাপো!');
      if (window.innerWidth <= 820) toggleSidebar(false);
    });
    list.appendChild(div);
  });
}
function toggleSidebar(show) {
  const sb = $('sidebar');
  const willShow = show !== undefined ? show : sb.classList.contains('hidden');
  sb.classList.toggle('hidden', !willShow);
  settings.sidebar = willShow;
  saveState();
}
function showSidePanel(name) {
  settings.panel = name;
  document.querySelectorAll('.abtn').forEach(b => b.classList.toggle('on', b.dataset.panel === name));
  ['explorer','examples','help'].forEach(p => $('side-' + p).style.display = p === name ? '' : 'none');
  saveState();
}

/* ---------- run ---------- */
function showPane(name) {
  document.querySelectorAll('.ptab').forEach(b => b.classList.toggle('on', b.dataset.pane === name));
  ['output','input','problems'].forEach(p => $('pane-' + p).classList.toggle('on', p === name));
  $('panel').classList.remove('hidden');
  $('btnPanelToggle').textContent = '⌄';
}
function runCode() {
  files[active] = editor.value;
  const stdin = $('stdinBox').value;
  settings.stdin = stdin;
  const out = $('output');
  const result = window.JellyC.runC(editor.value, stdin);
  let html = '<span class="sys">🪼 Running ' + esc(active) + ' …</span>\n';
  if (result.output) html += esc(result.output);
  if (result.error) {
    errorLine = result.error.line || 0;
    html += '\n<span class="err">❌ Error' + (errorLine ? ' (line ' + errorLine + ')' : '') + ': ' + esc(result.error.message) + '</span>\n';
    $('problems').innerHTML = '';
    const prob = document.createElement('div');
    prob.className = 'prob';
    prob.innerHTML = '<span class="ic">⊘</span><span class="ln"></span><span class="msg"></span>';
    prob.querySelector('.ln').textContent = errorLine ? active + ':' + errorLine : active;
    prob.querySelector('.msg').textContent = result.error.message;
    prob.addEventListener('click', () => gotoLine(errorLine));
    $('problems').appendChild(prob);
    $('probBadge').style.display = 'inline-block';
    $('stProblems').textContent = '⊘ 1  ⚠ 0';
    $('stRun').textContent = '❌ Error';
    $('stRun').style.color = 'var(--red)';
  } else {
    errorLine = 0;
    html += '\n<span class="ok">✅ Program finished (exit code ' + result.exitCode + ', ' + result.timeMs + ' ms)</span>\n';
    $('problems').innerHTML = '<div class="prob-none">✅ No problems — কোনো সমস্যা নেই।</div>';
    $('probBadge').style.display = 'none';
    $('stProblems').textContent = '⊘ 0  ⚠ 0';
    $('stRun').textContent = '✅ ' + result.timeMs + ' ms';
    $('stRun').style.color = 'var(--green)';
  }
  out.innerHTML = html;
  out.scrollTop = out.scrollHeight;
  showPane('output');
  renderEditor(); saveState();
}
function gotoLine(line) {
  if (!line) return;
  const lines = editor.value.split('\n');
  let pos = 0;
  for (let i = 0; i < Math.min(line - 1, lines.length); i++) pos += lines[i].length + 1;
  editor.focus();
  editor.selectionStart = editor.selectionEnd = pos;
  editor.scrollTop = Math.max(0, (line - 4) * lineHeightPx());
  renderEditor();
}

/* ---------- format (basic indent) ---------- */
function formatCode() {
  const lines = editor.value.split('\n');
  let depth = 0;
  const out = lines.map(raw => {
    const t = raw.trim();
    if (!t) return '';
    if (t.startsWith('#')) return t;
    let d = depth;
    if (t.startsWith('}') || t.startsWith(')') || t.startsWith(']')) d = Math.max(0, depth - 1);
    if (/^(case\b.*|default\s*):/.test(t)) d = Math.max(0, depth - 1);
    // count braces outside strings/comments (rough)
    const stripped = t.replace(/"(\\.|[^"\\])*"/g, '""').replace(/'(\\.|[^'\\])*'/g, "''").replace(/\/\/.*$/, '');
    const opens = (stripped.match(/\{/g) || []).length;
    const closes = (stripped.match(/\}/g) || []).length;
    depth = Math.max(0, depth + opens - closes);
    return '    '.repeat(d) + t;
  });
  setCode(out.join('\n'), true);
  toast('⇥ Format হয়ে গেছে');
}

/* ---------- find & replace ---------- */
function findCount() {
  const q = $('findInput').value;
  if (!q) { $('findCount').textContent = ''; return 0; }
  const n = editor.value.split(q).length - 1;
  $('findCount').textContent = n + ' found';
  return n;
}
function findNext() {
  const q = $('findInput').value;
  if (!q) return;
  let idx = editor.value.indexOf(q, editor.selectionEnd);
  if (idx < 0) idx = editor.value.indexOf(q);
  if (idx < 0) { toast('🔍 পাওয়া যায়নি: ' + q); return; }
  editor.focus();
  editor.selectionStart = idx; editor.selectionEnd = idx + q.length;
  const line = editor.value.slice(0, idx).split('\n').length;
  editor.scrollTop = Math.max(0, (line - 4) * lineHeightPx());
  renderEditor(); findCount();
}
function replaceOne() {
  const q = $('findInput').value, r = $('replaceInput').value;
  if (!q) return;
  const sel = editor.value.slice(editor.selectionStart, editor.selectionEnd);
  if (sel === q) {
    editor.setRangeText(r, editor.selectionStart, editor.selectionEnd, 'end');
    files[active] = editor.value; renderEditor(); saveState();
  }
  findNext();
}
function replaceAll() {
  const q = $('findInput').value, r = $('replaceInput').value;
  if (!q) return;
  const n = editor.value.split(q).length - 1;
  if (!n) { toast('🔍 পাওয়া যায়নি: ' + q); return; }
  setCode(editor.value.split(q).join(r), true);
  findCount();
  toast('🔁 ' + n + ' জায়গায় বদলানো হয়েছে');
}

/* ---------- sea background ---------- */
function buildSea() {
  const sea = $('sea');
  const jellies = [
    { left:'4%', top:'12%', size:74, color:'#ff6ec7', delay:'0s' },
    { left:'88%', top:'8%', size:56, color:'#4de8ff', delay:'1.6s' },
    { left:'78%', top:'62%', size:88, color:'#b388ff', delay:'3s' },
    { left:'10%', top:'72%', size:48, color:'#4de8ff', delay:'2.2s' },
    { left:'55%', top:'4%', size:38, color:'#ff9ee2', delay:'4s' },
  ];
  jellies.forEach(j => {
    const d = document.createElement('div');
    d.className = 'jelly';
    d.style.cssText = 'left:' + j.left + ';top:' + j.top + ';width:' + j.size + 'px;color:' + j.color + ';animation-delay:' + j.delay;
    d.innerHTML = '<svg viewBox="0 0 100 120" fill="none"><path d="M12 52 C12 22 30 8 50 8 C70 8 88 22 88 52 C88 60 80 62 74 56 C68 62 60 62 55 56 C50 62 42 62 37 56 C30 62 20 62 15 56 C12 58 12 56 12 52Z" fill="currentColor" opacity="0.55"/><circle cx="38" cy="34" r="5" fill="#fff" opacity="0.7"/><circle cx="62" cy="30" r="4" fill="#fff" opacity="0.6"/><path d="M28 60 C24 78 34 88 28 108" stroke="currentColor" stroke-width="5" stroke-linecap="round" opacity="0.7"/><path d="M50 62 C46 82 56 92 50 114" stroke="currentColor" stroke-width="5" stroke-linecap="round" opacity="0.7"/><path d="M72 60 C68 78 78 88 72 108" stroke="currentColor" stroke-width="5" stroke-linecap="round" opacity="0.7"/></svg>';
    sea.appendChild(d);
  });
  for (let i = 0; i < 16; i++) {
    const b = document.createElement('div');
    b.className = 'bubble';
    const size = 4 + Math.random() * 12;
    b.style.cssText = 'left:' + (Math.random() * 98) + '%;width:' + size + 'px;height:' + size + 'px;animation-duration:' + (9 + Math.random() * 14) + 's;animation-delay:-' + (Math.random() * 16) + 's';
    sea.appendChild(b);
  }
}

/* ---------- symbol keyboard ---------- */
function buildSymRow() {
  const syms = ['{','}','(',')','[',']',';','"',"'",'#','<','>','=','+','-','*','/','%','&','|','!','_',',','.','\\n','\\t',':','?'];
  const pairs = { '{':['{','}'], '(':['(',')'], '[':['[',']'], '"':['"','"'], "'":["'","'"] };
  const row = $('symrow');
  syms.forEach(s => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = s;
    b.addEventListener('mousedown', e => e.preventDefault());
    b.addEventListener('click', () => {
      if (pairs[s]) insertAtCursor(pairs[s][0] + pairs[s][1], 1);
      else insertAtCursor(s, 0);
    });
    row.appendChild(b);
  });
  const tab = document.createElement('button');
  tab.type = 'button'; tab.textContent = '⇥ Tab';
  tab.addEventListener('mousedown', e => e.preventDefault());
  tab.addEventListener('click', () => insertAtCursor('    ', 0));
  row.appendChild(tab);
}

/* ---------- editor events ---------- */
const PAIRS = { '(':')', '[':']', '{':'}', '"':'"', "'":"'" };
editor.addEventListener('input', () => {
  files[active] = editor.value;
  if (errorLine) errorLine = 0;
  renderEditor(); saveState();
});
editor.addEventListener('scroll', syncScroll);
editor.addEventListener('click', () => { renderEditor(); });
editor.addEventListener('keyup', e => {
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(e.key)) renderEditor();
});
editor.addEventListener('keydown', e => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); files[active] = editor.value; saveState(); toast('💾 Saved — ' + active); return; }
  if ((mod && e.key === 'Enter') || e.key === 'F5') { e.preventDefault(); runCode(); return; }
  if (mod && e.key.toLowerCase() === 'f') { e.preventDefault(); openFind(); return; }
  if (mod && e.key === '/') { e.preventDefault(); toggleComment(); return; }
  if (e.key === 'Tab') {
    e.preventDefault();
    if (e.shiftKey) dedentSelection(); else indentSelection();
    return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    const pos = editor.selectionStart;
    const before = editor.value.slice(0, pos);
    const lineStart = before.lastIndexOf('\n') + 1;
    const curLine = before.slice(lineStart);
    const indent = (curLine.match(/^\s*/) || [''])[0];
    const after = editor.value.slice(editor.selectionEnd);
    if (curLine.trimEnd().endsWith('{') && after.startsWith('}')) {
      insertAtCursor('\n' + indent + '    \n' + indent, indent.length + 1);
    } else if (curLine.trimEnd().endsWith('{')) {
      insertAtCursor('\n' + indent + '    ', 0);
    } else {
      insertAtCursor('\n' + indent, 0);
    }
    return;
  }
  if (PAIRS[e.key] && !mod) {
    const s = editor.selectionStart, en = editor.selectionEnd;
    const selected = editor.value.slice(s, en);
    // typing closing char over existing one: just move
    if ((e.key === '"' || e.key === "'") && editor.value[s] === e.key && s === en) {
      e.preventDefault(); editor.selectionStart = editor.selectionEnd = s + 1; renderEditor(); return;
    }
    e.preventDefault();
    if (selected) insertAtCursor(e.key + selected + PAIRS[e.key], 1);
    else insertAtCursor(e.key + PAIRS[e.key], 1);
    return;
  }
  if ([')',']','}'].includes(e.key) && editor.value[editor.selectionStart] === e.key &&
      editor.selectionStart === editor.selectionEnd) {
    e.preventDefault();
    editor.selectionStart = editor.selectionEnd = editor.selectionStart + 1;
    renderEditor(); return;
  }
  if (e.key === 'Backspace' && editor.selectionStart === editor.selectionEnd) {
    const s = editor.selectionStart;
    const prev = editor.value[s - 1], next = editor.value[s];
    if (prev && PAIRS[prev] === next) {
      e.preventDefault();
      editor.setRangeText('', s - 1, s + 1, 'end');
      files[active] = editor.value; renderEditor(); saveState();
    }
  }
});
function indentSelection() {
  const s = editor.selectionStart, e = editor.selectionEnd;
  const val = editor.value;
  if (s === e || !val.slice(s, e).includes('\n')) { insertAtCursor('    ', 0); return; }
  const lineStart = val.lastIndexOf('\n', s - 1) + 1;
  const block = val.slice(lineStart, e);
  const indented = block.split('\n').map(l => '    ' + l).join('\n');
  editor.setRangeText(indented, lineStart, e, 'select');
  files[active] = editor.value; renderEditor(); saveState(); editor.focus();
}
function dedentSelection() {
  const s = editor.selectionStart, e = editor.selectionEnd;
  const val = editor.value;
  const lineStart = val.lastIndexOf('\n', s - 1) + 1;
  const block = val.slice(lineStart, e);
  const dedented = block.split('\n').map(l => l.replace(/^ {1,4}/, '')).join('\n');
  editor.setRangeText(dedented, lineStart, e, 'select');
  files[active] = editor.value; renderEditor(); saveState(); editor.focus();
}
function toggleComment() {
  const s = editor.selectionStart, e = editor.selectionEnd;
  const val = editor.value;
  const lineStart = val.lastIndexOf('\n', s - 1) + 1;
  let lineEnd = val.indexOf('\n', e); if (lineEnd < 0) lineEnd = val.length;
  const block = val.slice(lineStart, lineEnd);
  const lines = block.split('\n');
  const allCommented = lines.every(l => !l.trim() || l.trimStart().startsWith('//'));
  const changed = lines.map(l => {
    if (!l.trim()) return l;
    if (allCommented) return l.replace(/^(\s*)\/\/ ?/, '$1');
    return l.replace(/^(\s*)/, '$1// ');
  }).join('\n');
  editor.setRangeText(changed, lineStart, lineEnd, 'select');
  files[active] = editor.value; renderEditor(); saveState(); editor.focus();
}
function openFind() {
  $('findbar').classList.add('open');
  const sel = editor.value.slice(editor.selectionStart, editor.selectionEnd);
  if (sel && !sel.includes('\n')) $('findInput').value = sel;
  $('findInput').focus(); $('findInput').select();
  findCount();
}

/* ---------- toolbar / panel events ---------- */
function applySettings() {
  document.documentElement.style.setProperty('--editor-font', settings.font + 'px');
  document.body.classList.toggle('wrap', !!settings.wrap);
  $('btnWrap').classList.toggle('on', !!settings.wrap);
  $('stdinBox').value = settings.stdin || '';
  if (window.innerWidth <= 820 && settings.sidebar === undefined) settings.sidebar = false;
  $('sidebar').classList.toggle('hidden', settings.sidebar === false);
  showSidePanel(settings.panel || 'explorer');
}
$('runBtn').addEventListener('click', runCode);
$('btnFormat').addEventListener('click', formatCode);
$('btnFind').addEventListener('click', openFind);
$('btnFindClose').addEventListener('click', () => { $('findbar').classList.remove('open'); editor.focus(); });
$('btnFindNext').addEventListener('click', findNext);
$('btnReplaceOne').addEventListener('click', replaceOne);
$('btnReplaceAll').addEventListener('click', replaceAll);
$('findInput').addEventListener('input', findCount);
$('findInput').addEventListener('keydown', e => { if (e.key === 'Enter') findNext(); if (e.key === 'Escape') $('btnFindClose').click(); });
$('btnFontPlus').addEventListener('click', () => { settings.font = Math.min(24, settings.font + 1); applySettings(); renderEditor(); saveState(); });
$('btnFontMinus').addEventListener('click', () => { settings.font = Math.max(10, settings.font - 1); applySettings(); renderEditor(); saveState(); });
$('btnWrap').addEventListener('click', () => { settings.wrap = !settings.wrap; applySettings(); renderEditor(); saveState(); toast(settings.wrap ? '↵ Word wrap ON' : '↵ Word wrap OFF'); });
$('btnCopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(editor.value); toast('⧉ Code copy হয়েছে'); }
  catch (e) {
    editor.select();
    try { document.execCommand('copy'); toast('⧉ Code copy হয়েছে'); } catch (e2) { toast('⚠️ Copy করা গেল না'); }
    editor.selectionStart = editor.selectionEnd = 0;
  }
});
$('btnDownload').addEventListener('click', () => {
  if (window.JellyAndroid && window.JellyAndroid.saveFile) {
    // Android app: save through the native bridge (blob downloads don't work in WebView)
    const b64 = btoa(unescape(encodeURIComponent(editor.value)));
    window.JellyAndroid.saveFile(active, b64);
    toast('⬇ ' + active + ' save হচ্ছে…');
    return;
  }
  const blob = new Blob([editor.value], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = active;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('⬇ ' + active + ' download হচ্ছে');
});
function importFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    let name = file.name.replace(/[^\w.\- ]/g, '') || 'imported.c';
    if (!/\.(c|h)$/i.test(name)) name += '.c';
    name = uniqueName(name);
    files[name] = String(reader.result || '');
    openFile(name);
    toast('⬆ ' + name + ' import হয়েছে');
  };
  reader.readAsText(file);
}
$('btnImport').addEventListener('click', () => $('fileInput').click());
$('btnImport2').addEventListener('click', () => $('fileInput').click());
$('fileInput').addEventListener('change', e => { importFile(e.target.files[0]); e.target.value = ''; });
$('btnNewFile').addEventListener('click', newFile);
document.querySelectorAll('.abtn').forEach(b => b.addEventListener('click', () => {
  const name = b.dataset.panel;
  const sb = $('sidebar');
  if (!sb.classList.contains('hidden') && settings.panel === name && window.innerWidth <= 820) { toggleSidebar(false); return; }
  showSidePanel(name);
  toggleSidebar(true);
}));
document.querySelectorAll('.ptab').forEach(b => b.addEventListener('click', () => showPane(b.dataset.pane)));
$('btnClearOut').addEventListener('click', () => { $('output').innerHTML = '<span class="sys">🪼 Output cleared.</span>'; });
$('btnPanelToggle').addEventListener('click', () => {
  const p = $('panel');
  p.classList.toggle('hidden');
  $('btnPanelToggle').textContent = p.classList.contains('hidden') ? '⌃' : '⌄';
});
$('stdinBox').addEventListener('input', e => { settings.stdin = e.target.value; saveState(); });
$('minimap').addEventListener('click', e => {
  const rect = $('minimap').getBoundingClientRect();
  const ratio = (e.clientY - rect.top) / rect.height;
  editor.scrollTop = ratio * editor.scrollHeight - editor.clientHeight / 2;
  syncScroll();
});
document.addEventListener('keydown', e => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); files[active] = editor.value; saveState(); toast('💾 Saved — ' + active); }
  if (e.key === 'F5' || (mod && e.key === 'Enter' && document.activeElement === $('stdinBox'))) { e.preventDefault(); runCode(); }
});
window.addEventListener('resize', syncScroll);

/* ---------- init ---------- */
loadState();
buildSea();
buildSymRow();
renderExamples();
applySettings();
if (window.innerWidth <= 820 && !localStorage.getItem(LS_SET)) toggleSidebar(false);
openFile(active);
