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
 { file:'operators.c', title:'🧠 Analytical / CLO1', desc:'data types, operators, keywords — Mid 5 marks', stdin:'',
   code:'#include <stdio.h>\n\n// CLO1: variable, data type, operator, keyword\n// int float double char = data types\n// if else for return = keywords (নিজের নামে ব্যবহার করা যায় না)\nint main() {\n    int a = 17, b = 5;\n    float x = 2.5;\n    char ch = \'J\';\n\n    printf("a + b = %d\\n", a + b);   // arithmetic\n    printf("a / b = %d\\n", a / b);   // int division = 3\n    printf("a %% b = %d\\n", a % b);   // remainder = 2\n    printf("a > b = %d\\n", a > b);   // relational: 1 = true\n    printf("x * 2 = %.1f\\n", x * 2);\n    printf("ch = %c, ASCII = %d\\n", ch, ch);\n    printf("sizeof(int) = %d bytes\\n", (int)sizeof(int));\n    a++;              // increment\n    printf("a++ er por a = %d\\n", a);\n    return 0;\n}\n' },
 { file:'nested_if.c', title:'🪆 Nested If-Else', desc:'if-এর ভেতরে if — Mid 5 marks', stdin:'75',
   code:'#include <stdio.h>\n\nint main() {\n    int marks;\n    printf("Enter marks: ");\n    scanf("%d", &marks);\n\n    if (marks >= 40) {\n        printf("Pass!\\n");\n        if (marks >= 80) {\n            printf("Excellent (A+)\\n");\n        } else if (marks >= 60) {\n            printf("Good\\n");\n        } else {\n            printf("Average\\n");\n        }\n    } else {\n        printf("Fail - retake dite hobe\\n");\n        if (marks >= 33) {\n            printf("Kache chile! Ektu beshi practice koro\\n");\n        }\n    }\n    return 0;\n}\n' },
 { file:'math_lib.c', title:'📐 Math (math.h)', desc:'sqrt, pow, abs — Playlist 4', stdin:'',
   code:'#include <stdio.h>\n#include <math.h>\n#include <stdlib.h>\n\nint main() {\n    printf("sqrt(25)  = %.1f\\n", sqrt(25));\n    printf("pow(2,10) = %.0f\\n", pow(2, 10));\n    printf("abs(-7)   = %d\\n", abs(-7));\n    printf("ceil(2.3) = %.0f\\n", ceil(2.3));\n    printf("floor(2.7)= %.0f\\n", floor(2.7));\n    // right triangle: hypotenuse\n    float a = 3, b = 4;\n    printf("Hypotenuse = %.1f\\n", sqrt(a*a + b*b));\n    return 0;\n}\n' },
 { file:'series.c', title:'➕ Series Sum', desc:'1+2+...+n, 1^2+2^2+... — Playlist 8', stdin:'',
   code:'#include <stdio.h>\n\nint main() {\n    int n = 10, sum = 0, sqSum = 0;\n    for (int i = 1; i <= n; i++) {\n        sum = sum + i;          // 1+2+3+...+10\n        sqSum = sqSum + i * i;  // 1^2+2^2+...+10^2\n    }\n    printf("1+2+...+10       = %d\\n", sum);\n    printf("1^2+2^2+...+10^2 = %d\\n", sqSum);\n\n    // odd series: 1+3+5+...+19\n    int odd = 0;\n    for (int i = 1; i <= 19; i += 2) odd += i;\n    printf("1+3+5+...+19     = %d\\n", odd);\n    return 0;\n}\n' },
 { file:'array_2d.c', title:'🧮 2D Array', desc:'matrix যোগ — Final 7 marks', stdin:'',
   code:'#include <stdio.h>\n\nint main() {\n    int a[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    int sum = 0;\n\n    for (int i = 0; i < 2; i++) {        // row\n        for (int j = 0; j < 3; j++) {    // column\n            printf("%d ", a[i][j]);\n            sum += a[i][j];\n        }\n        printf("\\n");\n    }\n    printf("Total sum = %d\\n", sum);\n    return 0;\n}\n' },
 { file:'error_finding.c', title:'🐛 Error Finding', desc:'3টা ভুল খুঁজে ঠিক করো — Final 8 marks', stdin:'',
   code:'#include <stdio.h>\n#include <string.h>\n\n// ERROR FINDING PRACTICE (Final: 8 marks)\n// Ei code-e 3 ta vul ache. Age RUN kore output dekho,\n// tarpor vul gula thik koro.\n// Expected output:\n//   Sum 1..5 = 15\n//   Average = 3.00\n//   Length = 9\nint main() {\n    int sum = 0;\n    for (int i = 1; i < 5; i++) {     // BUG 1: loop kothay thamche?\n        sum += i;\n    }\n    printf("Sum 1..5 = %d\\n", sum);\n\n    float avg = sum / 5;              // BUG 2: int division hocche?\n    printf("Average = %.2f\\n", avg);\n\n    char s[] = "jellyfish";\n    printf("Length = %d\\n", (int)sizeof(s));  // BUG 3: sizeof vs strlen?\n    return 0;\n}\n' },
 { file:'file_handling.c', title:'🗂️ File Handling', desc:'fopen, fprintf, fgets, fclose — Playlist 15', stdin:'',
   code:'#include <stdio.h>\n\n// File handling: file-e lekha, tarpor file theke pora\n// JellyCode-e virtual file use hoy (run-er vitorei thake)\nint main() {\n    FILE *f = fopen("note.txt", "w");   // w = write mode\n    if (f == NULL) {\n        printf("File khola jayni!\\n");\n        return 1;\n    }\n    fprintf(f, "Hello Jellyfish\\n");\n    fprintf(f, "Retake pass hobei\\n");\n    fclose(f);\n\n    f = fopen("note.txt", "r");         // r = read mode\n    char line[50];\n    while (fgets(line, 50, f) != NULL) {\n        printf("%s", line);\n    }\n    fclose(f);\n    return 0;\n}\n' },
 { file:'advanced_c.c', title:'🚀 Advanced C', desc:'typedef, enum, bitwise, malloc — Playlist 18', stdin:'',
   code:'#include <stdio.h>\n#include <stdlib.h>\n\ntypedef enum { FAIL, PASS } Result;\n\nint main() {\n    int marks = 65;\n    Result r = (marks >= 40) ? PASS : FAIL;\n    printf("Result: %s\\n", r == PASS ? "PASS" : "FAIL");\n\n    int a = 6, b = 3;                    // bitwise\n    printf("6 & 3 = %d, 6 | 3 = %d\\n", a & b, a | b);\n\n    int *arr = (int*)malloc(3 * sizeof(int));  // dynamic memory\n    arr[0] = 10; arr[1] = 20; arr[2] = 30;\n    printf("malloc sum = %d\\n", arr[0] + arr[1] + arr[2]);\n    free(arr);\n    return 0;\n}\n' },
];


/* ---------- combined syllabus: Mid + Final + Anisul Islam playlist ---------- */
const DRIVE_FOLDER_URL = 'https://drive.google.com/drive/folders/1KCbJHkXTeEaTw0wrYbW3JieasEUHglUL';
const SYLLABUS = [
 { head:'🌱 শুরু — Basics', sub:'Playlist 1–4 + Mid CLO1 ভিত্তি', topics:[
   { id:'intro',    title:'Introduction to Programming', file:'hello.c',       tags:[['pl','Playlist 1']] },
   { id:'io',       title:'Input–Output (printf/scanf)', file:'scanf_sum.c',   tags:[['pl','Playlist 2']] },
   { id:'clo1',     title:'Analytical / CLO1 — variable, data type, operator, keyword', file:'operators.c', tags:[['mid','Mid 5'],['pl','Playlist 3']] },
   { id:'vars',     title:'Variables & printf format',   file:'variables.c',   tags:[['mid','Mid CLO1']] },
   { id:'math',     title:'Math (math.h)',               file:'math_lib.c',    tags:[['pl','Playlist 4']] },
 ]},
 { head:'📝 MID SYLLABUS — 25 marks', sub:'Conditional 5 · Switch 5 · Loops 10 · Analytical 5', topics:[
   { id:'cond',     title:'Conditional — if / else-if',  file:'grade.c',       tags:[['mid','Mid 5'],['pl','Playlist 5']] },
   { id:'nestedif', title:'Nested if-else',              file:'nested_if.c',   tags:[['mid','Mid 5'],['pl','Playlist 5']] },
   { id:'switch',   title:'Switch Case (calculator)',    file:'calculator.c',  tags:[['mid','Mid 5'],['pl','Playlist 6']] },
   { id:'loops',    title:'Loops — for / while / do-while', file:'loop_sum.c', tags:[['mid','Mid 10'],['pl','Playlist 7']] },
   { id:'series',   title:'Series sum',                  file:'series.c',      tags:[['mid','Loop practice'],['pl','Playlist 8']] },
   { id:'pattern',  title:'Pattern / Pyramid (nested loop)', file:'star_pattern.c', tags:[['mid','Mid 10'],['pl','Playlist 9']] },
 ]},
 { head:'🎓 FINAL SYLLABUS — 40 marks', sub:'1D Array 8 · String 7 · Function 4 · 2D Array 7 · Structure 6 · Error Finding 8', topics:[
   { id:'array1d',  title:'1D Array',                    file:'array_max.c',   tags:[['final','Final 8'],['pl','Playlist 10']] },
   { id:'array2d',  title:'2D Array',                    file:'array_2d.c',    tags:[['final','Final 7'],['pl','Playlist 11']] },
   { id:'string',   title:'String',                      file:'string_reverse.c', tags:[['final','Final 7'],['pl','Playlist 12']] },
   { id:'function', title:'Function',                    file:'factorial.c',   tags:[['final','Final 4'],['pl','Playlist 13']] },
   { id:'recursion',title:'Recursion',                   file:'fibonacci.c',   tags:[['final','Function'],['pl','Playlist 14']] },
   { id:'struct',   title:'Structure',                   file:'struct_student.c', tags:[['final','Final 6'],['pl','Playlist 16']] },
   { id:'errfind',  title:'Error Finding (mixed)',       file:'error_finding.c', tags:[['final','Final 8']] },
 ]},
 { head:'🚀 আরো এগিয়ে যাও', sub:'Playlist-এর বাকি টপিক', topics:[
   { id:'file',     title:'File Handling',               file:'file_handling.c', tags:[['pl','Playlist 15']] },
   { id:'pointer',  title:'Pointer',                     file:'pointer_swap.c', tags:[['pl','Playlist 17']] },
   { id:'advanced', title:'Advanced C',                  file:'advanced_c.c',  tags:[['pl','Playlist 18']] },
   { id:'prime',    title:'Extra: Prime Check',          file:'prime.c',       tags:[['mid','Loop + if']] },
 ]},
];

/* ---------- state ---------- */
const LS_FILES = 'jellycode.files.v1', LS_SET = 'jellycode.settings.v1';
let files = {};        // name -> code
let openTabs = [];     // names
let active = null;
let settings = { font: 14, wrap: false, stdin: '', sidebar: true, panel: 'explorer', done: {} };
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
  renderEditor(); saveState(); recordHistory();
}

/* ---------- undo / redo history (per file) ---------- */
const histByFile = {};
let histTimer = null, applyingHistory = false;
let undoBtn = null, redoBtn = null;
function hist() {
  if (!histByFile[active]) histByFile[active] = { undo: [], redo: [] };
  return histByFile[active];
}
function snapshot() {
  return { value: editor.value, s: editor.selectionStart, e: editor.selectionEnd };
}
function updateUndoBtns() {
  const h = active ? hist() : { undo: [], redo: [] };
  const canUndo = h.undo.some(x => x.value !== editor.value);
  const canRedo = h.redo.length > 0;
  if (undoBtn) { undoBtn.disabled = !canUndo; undoBtn.style.opacity = canUndo ? '1' : '.35'; }
  if (redoBtn) { redoBtn.disabled = !canRedo; redoBtn.style.opacity = canRedo ? '1' : '.35'; }
}
function recordHistory() {
  if (applyingHistory || !active) return;
  const h = hist();
  const snap = snapshot();
  if (!h.undo.length || h.undo[h.undo.length - 1].value !== snap.value) {
    h.undo.push(snap);
    if (h.undo.length > 100) h.undo.shift();
  }
  h.redo = [];
  updateUndoBtns();
}
function recordHistorySoon() {
  clearTimeout(histTimer);
  histTimer = setTimeout(recordHistory, 700);
}
function applySnapshot(snap) {
  applyingHistory = true;
  editor.value = snap.value;
  editor.selectionStart = Math.min(snap.s, snap.value.length);
  editor.selectionEnd = Math.min(snap.e, snap.value.length);
  files[active] = editor.value;
  if (errorLine) errorLine = 0;
  renderEditor(); saveState(); editor.focus();
  applyingHistory = false;
  updateUndoBtns();
}
function undoEdit() {
  clearTimeout(histTimer);
  const h = hist();
  while (h.undo.length && h.undo[h.undo.length - 1].value === editor.value) h.undo.pop();
  if (!h.undo.length) { toast('↩ Undo করার কিছু নাই'); updateUndoBtns(); return; }
  h.redo.push(snapshot());
  applySnapshot(h.undo.pop());
  toast('↩ Undo');
}
function redoEdit() {
  clearTimeout(histTimer);
  const h = hist();
  if (!h.redo.length) { toast('↪ Redo করার কিছু নাই'); updateUndoBtns(); return; }
  h.undo.push(snapshot());
  applySnapshot(h.redo.pop());
  toast('↪ Redo');
}
function insertAtCursor(text, cursorBack) {
  const s = editor.selectionStart, e = editor.selectionEnd;
  editor.setRangeText(text, s, e, 'end');
  if (cursorBack) editor.selectionStart = editor.selectionEnd = editor.selectionStart - cursorBack;
  files[active] = editor.value;
  renderEditor(); saveState(); recordHistory();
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
  if (!histByFile[name] || !histByFile[name].undo.length) {
    histByFile[name] = { undo: [{ value: files[name], s: 0, e: 0 }], redo: [] };
  }
  renderFiles(); renderEditor(); saveState(); updateUndoBtns();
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
function openExample(ex) {
  if (files[ex.file] === undefined) files[ex.file] = ex.code;
  openFile(ex.file);
  if (ex.stdin) { $('stdinBox').value = ex.stdin; settings.stdin = ex.stdin; saveState(); }
  toast('📚 ' + ex.file + ' খুলেছে — ▶ RUN চাপো!');
  if (window.innerWidth <= 820) toggleSidebar(false);
}
function syllabusTotals() {
  let total = 0, done = 0;
  SYLLABUS.forEach(sec => sec.topics.forEach(t => { total++; if (settings.done && settings.done[t.id]) done++; }));
  return { total, done, pct: total ? Math.round(done * 100 / total) : 0 };
}
function renderExamples() {
  if (!settings.done) settings.done = {};
  const byFile = {};
  EXAMPLES.forEach(ex => { byFile[ex.file] = ex; });
  const { total, done, pct } = syllabusTotals();
  $('syllabusProgress').innerHTML =
    '<div class="prog-wrap"><div class="prog-label"><span>🎯 রিটেক প্রস্তুতি</span>' +
    '<b>' + done + '/' + total + ' টপিক · ' + pct + '%</b></div>' +
    '<div class="prog-track"><div class="prog-fill" style="width:' + pct + '%"></div></div>' +
    '<div style="font-size:11.5px;color:var(--dim);margin-top:6px">' +
    (pct === 100 ? '🏆 সব টপিক শেষ! রিটেকের জন্য তৈরি মামু!' : 'টপিক শেষ হলে ✅ tick দাও, progress বাড়বে।') +
    '</div></div>';
  const list = $('exampleList'); list.innerHTML = '';
  SYLLABUS.forEach(sec => {
    const h = document.createElement('div'); h.className = 'sec-head'; h.textContent = sec.head; list.appendChild(h);
    const sub = document.createElement('div'); sub.className = 'sec-sub'; sub.textContent = sec.sub; list.appendChild(sub);
    sec.topics.forEach(t => {
      const ex = byFile[t.file];
      const div = document.createElement('div');
      div.className = 'topic' + (settings.done[t.id] ? ' done' : '');
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = !!settings.done[t.id];
      cb.setAttribute('aria-label', t.title + ' done');
      cb.addEventListener('click', ev => ev.stopPropagation());
      cb.addEventListener('change', () => {
        settings.done[t.id] = cb.checked;
        saveState(); renderExamples();
        if (cb.checked) toast('✅ ' + t.title + ' শেষ! ' + syllabusTotals().pct + '% complete');
      });
      const body = document.createElement('div');
      const tt = document.createElement('div'); tt.className = 'tt'; tt.textContent = t.title;
      const tags = document.createElement('div'); tags.className = 'tags';
      t.tags.forEach(([cls, label]) => {
        const chip = document.createElement('span'); chip.className = 'tag ' + cls; chip.textContent = label;
        tags.appendChild(chip);
      });
      const fchip = document.createElement('span'); fchip.className = 'tag'; fchip.textContent = t.file;
      tags.appendChild(fchip);
      body.appendChild(tt); body.appendChild(tags);
      div.appendChild(cb); div.appendChild(body);
      div.addEventListener('click', () => { if (ex) openExample(ex); });
      list.appendChild(div);
    });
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
  if (focusMode) setFocusMode(false);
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
    files[active] = editor.value; renderEditor(); saveState(); recordHistory();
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


/* ---------- save / shortcuts / focus / zoom / backup ---------- */
function saveNow() {
  files[active] = editor.value;
  try {
    localStorage.setItem(LS_FILES, JSON.stringify({ files, openTabs, active }));
    localStorage.setItem(LS_SET, JSON.stringify(settings));
  } catch (e) {}
  toast('💾 Saved — ' + active);
}
let ctrlSticky = false, ctrlBtn = null, lastShortcutAt = 0, lastShortcutKey = '';
function setCtrlSticky(on) {
  ctrlSticky = on;
  if (ctrlBtn) ctrlBtn.classList.toggle('on', on);
  if (on) toast('Ctrl চাপা আছে — এখন keyboard-এ s / f / / / z / y চাপো');
}
function handleShortcut(k) {
  const now = Date.now();
  if (k === lastShortcutKey && now - lastShortcutAt < 350) return; // keydown+beforeinput dedupe
  lastShortcutKey = k; lastShortcutAt = now;
  if (k === 's') saveNow();
  else if (k === 'f') openFind();
  else if (k === '/') toggleComment();
  else if (k === 'enter') runCode();
  else if (k === 'a') { editor.focus(); editor.select(); }
  else if (k === 'z') undoEdit();
  else if (k === 'y') redoEdit();
  else if (k === 'c') { $('btnCopy').click(); }
  else if (k === 'x') { editor.focus(); document.execCommand('cut'); files[active] = editor.value; renderEditor(); saveState(); recordHistory(); }
  else toast('Ctrl+' + k.toUpperCase() + ' — এই shortcut নাই। Ctrl+S/F/Z/A চেষ্টা করো');
}
function setFont(px, announce) {
  settings.font = Math.max(10, Math.min(28, Math.round(px * 10) / 10));
  document.documentElement.style.setProperty('--editor-font', settings.font + 'px');
  updateStatus(); syncScroll(); saveState();
  if (announce) toast('🔍 Zoom ' + Math.round(settings.font / 14 * 100) + '% · ' + Math.round(settings.font) + 'px');
}
let focusMode = false;
function setFocusMode(on) {
  focusMode = on;
  document.body.classList.toggle('focus', on);
  $('btnFocus').classList.toggle('on', on);
  $('btnFocus').textContent = on ? '⛶✕' : '⛶';
  if (on) toast('⛶ Focus mode — পুরো স্ক্রিনে শুধু কোড। ▶ RUN নিচেই আছে');
  setTimeout(syncScroll, 60);
}
function downloadBlob(name, text, type) {
  if (window.JellyAndroid && window.JellyAndroid.saveFile) {
    window.JellyAndroid.saveFile(name, btoa(unescape(encodeURIComponent(text))));
    return;
  }
  const blob = new Blob([text], { type: type || 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function exportBackup() {
  files[active] = editor.value;
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  const name = 'jellycode-backup-' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '.json';
  const data = {
    app: 'JellyCode C Studio', version: '1.2', exportedAt: d.toISOString(),
    files, openTabs, active, settings,
  };
  const ok = confirm('☁️ Drive backup\n\n' + name + ' ফাইলটা download হবে (সব কোড + সিলেবাস progress)।\n' +
    'তারপর Drive-এর "Jelly" folder খুলবে — ফাইলটা সেখানে upload করে রাখো।\n\n' +
    'মনে রেখো: auto-upload হয় না, upload-টা নিজে করতে হবে।');
  if (!ok) return;
  downloadBlob(name, JSON.stringify(data, null, 2), 'application/json');
  toast('☁️ Backup download হচ্ছে — এখন Drive-এর Jelly folder-এ upload করো');
  setTimeout(() => {
    if (window.JellyAndroid && window.JellyAndroid.openUrl) {
      window.JellyAndroid.openUrl(DRIVE_FOLDER_URL); // Android: open in phone browser
    } else {
      const w = window.open(DRIVE_FOLDER_URL, '_blank');
      if (!w) toast('Drive folder: ' + DRIVE_FOLDER_URL);
    }
  }, 700);
}
function restoreBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch (e) { return false; }
  if (!data || data.app !== 'JellyCode C Studio' || !data.files || typeof data.files !== 'object') return false;
  if (!confirm('♻️ Restore করলে এখনকার সব ফাইল backup-এর ফাইল দিয়ে replace হবে। ঠিক আছে?')) return true;
  files = data.files;
  openTabs = (data.openTabs || []).filter(n => files[n] !== undefined);
  active = data.active && files[data.active] !== undefined ? data.active : Object.keys(files)[0];
  if (!openTabs.includes(active)) openTabs.push(active);
  if (data.settings) settings = Object.assign(settings, data.settings);
  if (!settings.done) settings.done = {};
  applySettings(); renderExamples(); openFile(active); saveState();
  toast('♻️ Restore হয়ে গেছে — ' + Object.keys(files).length + 'টা ফাইল ফিরে এসেছে');
  return true;
}

/* ---------- symbol keyboard ---------- */
function buildSymRow() {
  const syms = ['{','}','(',')','[',']',';','"',"'",'#','<','>','=','+','-','*','/','%','&','|','!','_',',','.','\\n','\\t',':','?'];
  const pairs = { '{':['{','}'], '(':['(',')'], '[':['[',']'], '"':['"','"'], "'":["'","'"] };
  const row = $('symrow');
  const run = document.createElement('button');
  run.type = 'button'; run.className = 'sym-run'; run.textContent = '▶ RUN';
  run.setAttribute('aria-label', 'Run code');
  run.addEventListener('mousedown', e => e.preventDefault());
  run.addEventListener('click', () => runCode());
  row.appendChild(run);
  const enter = document.createElement('button');
  enter.type = 'button'; enter.className = 'sym-key'; enter.textContent = '⏎ Enter';
  enter.addEventListener('mousedown', e => e.preventDefault());
  enter.addEventListener('click', () => insertAtCursor('\n', 0));
  row.appendChild(enter);
  const back = document.createElement('button');
  back.type = 'button'; back.className = 'sym-key'; back.textContent = '⌫';
  back.setAttribute('aria-label', 'Backspace');
  back.addEventListener('mousedown', e => e.preventDefault());
  back.addEventListener('click', () => {
    const a = editor.selectionStart, b = editor.selectionEnd;
    if (a === b && a > 0) { editor.value = editor.value.slice(0, a - 1) + editor.value.slice(a); editor.selectionStart = editor.selectionEnd = a - 1; }
    else if (a !== b) { editor.value = editor.value.slice(0, a) + editor.value.slice(b); editor.selectionStart = editor.selectionEnd = a; }
    files[active] = editor.value; renderEditor(); saveState(); recordHistory(); editor.focus();
  });
  row.appendChild(back);
  ctrlBtn = document.createElement('button');
  ctrlBtn.type = 'button'; ctrlBtn.className = 'sym-ctrl'; ctrlBtn.textContent = 'Ctrl';
  ctrlBtn.setAttribute('aria-label', 'Sticky Ctrl key');
  ctrlBtn.addEventListener('mousedown', e => e.preventDefault());
  ctrlBtn.addEventListener('click', () => { setCtrlSticky(!ctrlSticky); editor.focus(); });
  row.appendChild(ctrlBtn);
  undoBtn = document.createElement('button');
  undoBtn.type = 'button'; undoBtn.className = 'sym-short'; undoBtn.textContent = '↩';
  undoBtn.title = 'Undo (Ctrl+Z)'; undoBtn.setAttribute('aria-label', 'Undo');
  undoBtn.addEventListener('mousedown', e => e.preventDefault());
  undoBtn.addEventListener('click', () => undoEdit());
  row.appendChild(undoBtn);
  redoBtn = document.createElement('button');
  redoBtn.type = 'button'; redoBtn.className = 'sym-short'; redoBtn.textContent = '↪';
  redoBtn.title = 'Redo (Ctrl+Y)'; redoBtn.setAttribute('aria-label', 'Redo');
  redoBtn.addEventListener('mousedown', e => e.preventDefault());
  redoBtn.addEventListener('click', () => redoEdit());
  row.appendChild(redoBtn);
  updateUndoBtns();
  [['💾', 'Save (Ctrl+S)', () => saveNow()],
   ['🔍', 'Find (Ctrl+F)', () => openFind()],
   ['//', 'Comment (Ctrl+/)', () => toggleComment()]].forEach(([label, title, fn]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sym-short'; b.textContent = label; b.title = title;
    b.setAttribute('aria-label', title);
    b.addEventListener('mousedown', e => e.preventDefault());
    b.addEventListener('click', fn);
    row.appendChild(b);
  });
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
  renderEditor(); saveState(); recordHistorySoon();
});
editor.addEventListener('beforeinput', e => {
  if (!ctrlSticky) return;
  const ch = e.data && e.data.length === 1 ? e.data : null;
  if (ch) {
    e.preventDefault();
    setCtrlSticky(false);
    handleShortcut(ch.toLowerCase());
  } else if (e.inputType === 'insertLineBreak') {
    e.preventDefault();
    setCtrlSticky(false);
    handleShortcut('enter');
  }
});
editor.addEventListener('scroll', syncScroll);
editor.addEventListener('click', () => { renderEditor(); });
editor.addEventListener('keyup', e => {
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(e.key)) renderEditor();
});
editor.addEventListener('keydown', e => {
  if (ctrlSticky && !e.ctrlKey && !e.metaKey && (e.key.length === 1 || e.key === 'Enter')) {
    e.preventDefault();
    setCtrlSticky(false);
    handleShortcut(e.key === 'Enter' ? 'enter' : e.key.toLowerCase());
    return;
  }
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); files[active] = editor.value; saveState(); toast('💾 Saved — ' + active); return; }
  if ((mod && e.key === 'Enter') || e.key === 'F5') { e.preventDefault(); runCode(); return; }
  if (mod && e.key.toLowerCase() === 'f') { e.preventDefault(); openFind(); return; }
  if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undoEdit(); return; }
  if ((mod && e.shiftKey && e.key.toLowerCase() === 'z') || (mod && e.key.toLowerCase() === 'y')) { e.preventDefault(); redoEdit(); return; }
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
  files[active] = editor.value; renderEditor(); saveState(); recordHistory(); editor.focus();
}
function dedentSelection() {
  const s = editor.selectionStart, e = editor.selectionEnd;
  const val = editor.value;
  const lineStart = val.lastIndexOf('\n', s - 1) + 1;
  const block = val.slice(lineStart, e);
  const dedented = block.split('\n').map(l => l.replace(/^ {1,4}/, '')).join('\n');
  editor.setRangeText(dedented, lineStart, e, 'select');
  files[active] = editor.value; renderEditor(); saveState(); recordHistory(); editor.focus();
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
  files[active] = editor.value; renderEditor(); saveState(); recordHistory(); editor.focus();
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
$('btnFontPlus').addEventListener('click', () => setFont(settings.font + 1, true));
$('btnFontMinus').addEventListener('click', () => setFont(settings.font - 1, true));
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
    if (/\.json$/i.test(file.name) && restoreBackup(String(reader.result || ''))) return;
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

$('btnFocus').addEventListener('click', () => setFocusMode(!focusMode));
$('focusExit').addEventListener('click', () => setFocusMode(false));
$('btnBackup').addEventListener('click', exportBackup);
$('btnBackup2').addEventListener('click', exportBackup);
$('btnRestore').addEventListener('click', () => $('fileInput').click());

/* pinch zoom on editor (two fingers) + Ctrl+wheel on laptop */
(function initZoom() {
  const wrap = $('editorWrap');
  let pinchDist = 0, pinchFont = 14, pinching = false;
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  wrap.addEventListener('touchstart', e => {
    if (e.touches.length === 2) {
      pinching = true;
      pinchDist = dist(e.touches);
      pinchFont = settings.font;
      e.preventDefault();
    }
  }, { passive: false });
  wrap.addEventListener('touchmove', e => {
    if (pinching && e.touches.length === 2) {
      e.preventDefault();
      const ratio = dist(e.touches) / (pinchDist || 1);
      setFont(pinchFont * ratio, false);
    }
  }, { passive: false });
  const endPinch = e => {
    if (pinching && e.touches.length < 2) {
      pinching = false;
      setFont(settings.font, true);
      editor.focus();
    }
  };
  wrap.addEventListener('touchend', endPinch);
  wrap.addEventListener('touchcancel', endPinch);
  wrap.addEventListener('gesturestart', e => e.preventDefault());
  wrap.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      setFont(settings.font + (e.deltaY < 0 ? 1 : -1), true);
    }
  }, { passive: false });
})();

/* ---------- init ---------- */
loadState();
buildSea();
buildSymRow();
renderExamples();
applySettings();
if (window.innerWidth <= 820 && !localStorage.getItem(LS_SET)) toggleSidebar(false);
openFile(active);
