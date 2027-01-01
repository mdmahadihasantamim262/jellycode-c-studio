const { runC } = require('./c-interpreter.js');
let pass = 0, fail = 0;
function check(name, src, stdin, expected) {
  const r = runC(src, stdin || '');
  const ok = !r.error && r.output === expected;
  if (ok) { pass++; console.log('PASS', name); }
  else {
    fail++;
    console.log('FAIL', name);
    console.log('  expected:', JSON.stringify(expected));
    console.log('  got     :', JSON.stringify(r.output));
    if (r.error) console.log('  error   : line', r.error.line, r.error.message);
  }
}
const H = '#include <stdio.h>\n';

check('hello', H + 'int main(){ printf("Hello, Jellyfish!\\n"); return 0; }', '', 'Hello, Jellyfish!\n');
check('scanf sum', H + 'int main(){ int a,b; scanf("%d %d",&a,&b); printf("Sum = %d\\n", a+b); return 0; }', '10 20', 'Sum = 30\n');
check('grade if-else', H + `int main(){ int marks=85; if(marks>=80) printf("A+\\n"); else if(marks>=70) printf("A\\n"); else printf("F\\n"); return 0; }`, '', 'A+\n');
check('loop sum 1..100', H + 'int main(){ int s=0; for(int i=1;i<=100;i++) s+=i; printf("%d\\n",s); return 0; }', '', '5050\n');
check('star pattern', H + 'int main(){ for(int i=1;i<=3;i++){ for(int j=1;j<=i;j++) printf("*"); printf("\\n"); } return 0; }', '', '*\n**\n***\n');
check('array max', H + 'int main(){ int a[5]={3,9,2,7,5}; int m=a[0]; for(int i=1;i<5;i++) if(a[i]>m) m=a[i]; printf("Max = %d\\n",m); return 0; }', '', 'Max = 9\n');
check('string reverse', H + '#include <string.h>\nint main(){ char s[]="jelly"; int n=strlen(s); for(int i=n-1;i>=0;i--) printf("%c",s[i]); printf("\\n"); return 0; }', '', 'yllej\n');
check('factorial function', H + 'int fact(int n){ int r=1; for(int i=2;i<=n;i++) r*=i; return r; } int main(){ printf("%d\\n", fact(5)); return 0; }', '', '120\n');
check('fibonacci recursion', H + 'int fib(int n){ if(n<2) return n; return fib(n-1)+fib(n-2); } int main(){ for(int i=0;i<7;i++) printf("%d ", fib(i)); printf("\\n"); return 0; }', '', '0 1 1 2 3 5 8 \n');
check('pointer swap', H + 'void swap(int *a, int *b){ int t=*a; *a=*b; *b=t; } int main(){ int x=5,y=9; swap(&x,&y); printf("%d %d\\n",x,y); return 0; }', '', '9 5\n');
check('struct student', H + 'struct Student{ char name[20]; int roll; float cgpa; }; int main(){ struct Student s={"Rahim", 101, 3.75}; printf("%s %d %.2f\\n", s.name, s.roll, s.cgpa); return 0; }', '', 'Rahim 101 3.75\n');
check('prime check', H + 'int main(){ int n=17, prime=1; for(int i=2;i<n;i++) if(n%i==0) prime=0; if(prime) printf("%d is prime\\n",n); else printf("not prime\\n"); return 0; }', '', '17 is prime\n');
check('switch calculator', H + `int main(){ int a=10,b=4; char op='*'; switch(op){ case '+': printf("%d\\n",a+b); break; case '-': printf("%d\\n",a-b); break; case '*': printf("%d\\n",a*b); break; case '/': printf("%d\\n",a/b); break; default: printf("invalid\\n"); } return 0; }`, '', '40\n');
check('2D array sum', H + 'int main(){ int a[2][3]={{1,2,3},{4,5,6}}; int s=0; for(int i=0;i<2;i++) for(int j=0;j<3;j++) s+=a[i][j]; printf("%d\\n",s); return 0; }', '', '21\n');
check('printf %.2f', H + 'int main(){ float pi=3.14159; printf("%.2f %05d %-6s|\\n", pi, 42, "hi"); return 0; }', '', '3.14 00042 hi    |\n');
/* extras */
check('define + ternary + while', H + '#define MAX 5\nint main(){ int i=0; while(i<MAX){ printf("%d ", i%2==0?i:-i); i++; } printf("\\n"); return 0; }', '', '0 -1 2 -3 4 \n');
check('do-while + break/continue', H + 'int main(){ int i=0; do{ i++; if(i==3) continue; if(i>5) break; printf("%d ",i);}while(1); printf("\\n"); return 0; }', '', '1 2 4 5 \n');
check('string lib', H + '#include <string.h>\nint main(){ char a[30]="Hello"; strcat(a," World"); printf("%s %d %d\\n", a, (int)strlen(a), strcmp(a,"Hello World")); return 0; }', '', 'Hello World 11 0\n');
check('scanf float+char+string', H + 'int main(){ float f; char c; char name[20]; scanf("%f %c %s",&f,&c,name); printf("%.1f %c %s\\n",f,c,name); return 0; }', '2.5 A Rahim', '2.5 A Rahim\n');
check('pointer arithmetic', H + 'int main(){ int a[4]={10,20,30,40}; int *p=a; printf("%d %d %d\\n", *p, *(p+2), p[3]); p++; printf("%d\\n",*p); return 0; }', '', '10 30 40\n20\n');
check('typedef struct + arrow', H + 'typedef struct{ int x; int y; } Point; int main(){ Point p={3,4}; Point *q=&p; printf("%d %d\\n", q->x, q->y); return 0; }', '', '3 4\n');
check('malloc array', H + '#include <stdlib.h>\nint main(){ int *a=(int*)malloc(3*sizeof(int)); a[0]=7;a[1]=8;a[2]=9; printf("%d\\n",a[0]+a[1]+a[2]); free(a); return 0; }', '', '24\n');
check('math lib', H + '#include <math.h>\nint main(){ printf("%.0f %.0f %d %.1f\\n", sqrt(16), pow(2,10), abs(-5), fabs(-2.5)); return 0; }', '', '4 1024 5 2.5\n');
check('int division + cast', H + 'int main(){ printf("%d %.2f\\n", 7/2, (float)7/2); return 0; }', '', '3 3.50\n');
check('sizeof + hex/oct/exp', H + 'int main(){ printf("%d %x %o %e\\n", (int)sizeof(int), 255, 8, 12345.0); return 0; }', '', '4 ff 10 1.234500e+4\n');
check('global + prototype', H + 'int g=10; int add(int,int); int main(){ printf("%d\\n", add(g,5)); return 0; } int add(int a,int b){ return a+b; }', '', '15\n');
check('puts putchar getchar', H + 'int main(){ puts("hi"); putchar(65); putchar(10); int c=getchar(); printf("%c\\n",c); return 0; }', 'Z', 'hi\nA\nZ\n');
check('pre/post inc + compound', H + 'int main(){ int i=5; printf("%d %d %d\\n", i++, i, ++i); i+=10; i*=2; printf("%d\\n",i); return 0; }', '', '5 6 7\n34\n');
check('char array scanf %s', H + 'int main(){ char name[20]; scanf("%s", name); printf("Hi %s\\n", name); return 0; }', 'Jelly', 'Hi Jelly\n');
check('nested struct init flat 2d', H + 'int main(){ int a[2][2]={1,2,3,4}; printf("%d %d\\n",a[0][1],a[1][0]); return 0; }', '', '2 3\n');
check('unsigned/long/double scanf', H + 'int main(){ long n; double d; scanf("%ld %lf",&n,&d); printf("%ld %.2lf\\n",n,d); return 0; }', '123456 3.14159', '123456 3.14\n');
check('rand seeded', H + '#include <stdlib.h>\nint main(){ srand(42); int a=rand()%100; srand(42); int b=rand()%100; printf("%d\\n", a==b); return 0; }', '', '1\n');
check('enum + bitwise', H + 'enum Day{ MON=1, TUE, WED }; int main(){ printf("%d %d\\n", WED, (5&3)|(1<<2)); return 0; }', '', '3 5\n');
/* error cases */
(function(){
  const r = runC(H + 'int main(){ int a; scanf("%d",&a); printf("%d",a); return 0; }', '');
  const ok = r.error && /Input/.test(r.error.message);
  console.log(ok ? 'PASS' : 'FAIL', 'scanf missing input error', ok ? '' : JSON.stringify(r));
  ok ? pass++ : fail++;
})();
(function(){
  const r = runC(H + 'int main(){ printf("x") return 0; }', '');
  const ok = r.error && r.error.line === 2;
  console.log(ok ? 'PASS' : 'FAIL', 'missing semicolon line number', ok ? '' : JSON.stringify(r));
  ok ? pass++ : fail++;
})();
(function(){
  const r = runC(H + 'int main(){ while(1){} return 0; }', '');
  const ok = r.error && /infinite loop/.test(r.error.message);
  console.log(ok ? 'PASS' : 'FAIL', 'infinite loop step limit', ok ? '' : JSON.stringify(r).slice(0,200));
  ok ? pass++ : fail++;
})();
(function(){
  const r = runC(H + 'int main(){ int a[3]={1,2,3}; printf("%d", a[10]); return 0; }', '');
  const ok = r.error && /out of bounds/.test(r.error.message);
  console.log(ok ? 'PASS' : 'FAIL', 'array out of bounds', ok ? '' : JSON.stringify(r));
  ok ? pass++ : fail++;
})();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
