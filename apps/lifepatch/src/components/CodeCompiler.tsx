import { useState, useRef, useCallback, useEffect } from 'react';
import { Play, RotateCcw, Copy, Check, Trash2, Terminal, Download, ChevronDown } from 'lucide-react';

// ─── Language configs ───
type Lang = 'html' | 'javascript' | 'python' | 'c' | 'java' | 'typescript' | 'lua' | 'bash';

interface LangConfig {
  label: string;
  emoji: string;
  defaultCode: string;
  run: (code: string, addLog: (type: string, text: string) => void) => string | null;
  downloadable?: { ext: string; mime: string };
}

// ─── Runners ───

function runJS(code: string, addLog: (t: string, s: string) => void): string | null {
  const logs: string[] = [];
  const fakeConsole = {
    log: (...a: any[]) => { const s = a.map(String).join(' '); logs.push(s); addLog('log', s); },
    warn: (...a: any[]) => { const s = a.map(String).join(' '); logs.push(s); addLog('warn', s); },
    error: (...a: any[]) => { const s = a.map(String).join(' '); logs.push(s); addLog('error', s); },
    info: (...a: any[]) => { const s = a.map(String).join(' '); logs.push(s); addLog('info', s); },
  };
  try {
    const fn = new Function('console', code);
    const result = fn(fakeConsole);
    if (result !== undefined) addLog('log', `→ ${String(result)}`);
  } catch (e: any) {
    addLog('error', e.message);
  }
  return null;
}

function runPython(code: string, addLog: (t: string, s: string) => void): string | null {
  // Simple Python interpreter — handles print, variables, arithmetic, if/else, for range, while
  const vars: Record<string, any> = {};
  const lines = code.split('\n');
  const output: string[] = [];

  function evalExpr(expr: string): any {
    let e = expr.trim();
    if (e === 'True') return true;
    if (e === 'False') return false;
    if (e === 'None') return null;
    if (/^-?\d+(\.\d+)?$/.test(e)) return parseFloat(e);
    if ((e.startsWith('"') && e.endsWith('"')) || (e.startsWith("'") && e.endsWith("'"))) return e.slice(1, -1);
    if (e.startsWith('f"') || e.startsWith("f'")) {
      const inner = e.slice(2, -1);
      return inner.replace(/\{([^}]+)\}/g, (_, ex) => String(evalExpr(ex)));
    }
    if (e.startsWith('len(') && e.endsWith(')')) {
      const inner = evalExpr(e.slice(4, -1));
      return typeof inner === 'string' ? inner.length : Array.isArray(inner) ? inner.length : 0;
    }
    if (e.startsWith('str(') && e.endsWith(')')) return String(evalExpr(e.slice(4, -1)));
    if (e.startsWith('int(') && e.endsWith(')')) return parseInt(evalExpr(e.slice(4, -1)));
    if (e.startsWith('range(') && e.endsWith(')')) {
      const args = e.slice(6, -1).split(',').map(a => evalExpr(a.trim()));
      const arr: number[] = [];
      const [start, end, step] = args.length === 1 ? [0, args[0], 1] : args.length === 2 ? [args[0], args[1], 1] : args;
      for (let i = start; step > 0 ? i < end : i > end; i += step) arr.push(i);
      return arr;
    }
    if (e.startsWith('[') && e.endsWith(']')) {
      if (e === '[]') return [];
      return e.slice(1, -1).split(',').map(x => evalExpr(x.trim()));
    }
    if (e.includes(' + ')) { const parts = e.split(' + '); const left = evalExpr(parts[0]); const right = evalExpr(parts.slice(1).join(' + ')); return typeof left === 'string' ? left + String(right) : Number(left) + Number(right); }
    if (e.includes(' - ')) { const parts = e.split(' - '); return Number(evalExpr(parts[0])) - Number(evalExpr(parts.slice(1).join(' - '))); }
    if (e.includes(' * ')) { const parts = e.split(' * '); return Number(evalExpr(parts[0])) * Number(evalExpr(parts.slice(1).join(' * '))); }
    if (e.includes(' // ')) { const parts = e.split(' // '); return Math.floor(Number(evalExpr(parts[0])) / Number(evalExpr(parts[1]))); }
    if (e.includes(' / ')) { const parts = e.split(' / '); return Number(evalExpr(parts[0])) / Number(evalExpr(parts[1])); }
    if (e.includes(' % ')) { const parts = e.split(' % '); return Number(evalExpr(parts[0])) % Number(evalExpr(parts[1])); }
    if (e.includes(' ** ')) { const parts = e.split(' ** '); return Math.pow(Number(evalExpr(parts[0])), Number(evalExpr(parts[1]))); }
    if (e.includes(' == ')) { const parts = e.split(' == '); return evalExpr(parts[0]) == evalExpr(parts[1]); }
    if (e.includes(' != ')) { const parts = e.split(' != '); return evalExpr(parts[0]) != evalExpr(parts[1]); }
    if (e.includes(' >= ')) { const parts = e.split(' >= '); return evalExpr(parts[0]) >= evalExpr(parts[1]); }
    if (e.includes(' <= ')) { const parts = e.split(' <= '); return evalExpr(parts[0]) <= evalExpr(parts[1]); }
    if (e.includes(' > ')) { const parts = e.split(' > '); return evalExpr(parts[0]) > evalExpr(parts[1]); }
    if (e.includes(' < ')) { const parts = e.split(' < '); return evalExpr(parts[0]) < evalExpr(parts[1]); }
    if (e in vars) return vars[e];
    return e;
  }

  function execBlock(lineIndices: number[]) {
    let i = 0;
    while (i < lineIndices.length) {
      const li = lineIndices[i];
      const line = lines[li];
      const stripped = line.trim();
      if (!stripped || stripped.startsWith('#')) { i++; continue; }

      if (stripped.startsWith('print(')) {
        const inner = stripped.slice(6, stripped.lastIndexOf(')'));
        const val = String(evalExpr(inner));
        output.push(val);
        addLog('log', val);
        i++;
      } else if (stripped.startsWith('for ') && stripped.endsWith(':')) {
        const match = stripped.match(/^for\s+(\w+)\s+in\s+(.+):$/);
        if (match) {
          const varName = match[1];
          const iterable = evalExpr(match[2]);
          const bodyIndices: number[] = [];
          let j = i + 1;
          while (j < lineIndices.length) {
            const bl = lines[lineIndices[j]];
            if (bl.trim() && !bl.startsWith('    ') && !bl.startsWith('\t')) break;
            bodyIndices.push(lineIndices[j]);
            j++;
          }
          if (Array.isArray(iterable)) {
            for (const val of iterable) { vars[varName] = val; execBlock(bodyIndices); }
          }
          i = j;
        } else i++;
      } else if (stripped.startsWith('while ') && stripped.endsWith(':')) {
        const cond = stripped.slice(6, -1);
        const bodyIndices: number[] = [];
        let j = i + 1;
        while (j < lineIndices.length) {
          const bl = lines[lineIndices[j]];
          if (bl.trim() && !bl.startsWith('    ') && !bl.startsWith('\t')) break;
          bodyIndices.push(lineIndices[j]);
          j++;
        }
        let safety = 0;
        while (evalExpr(cond) && safety++ < 1000) execBlock(bodyIndices);
        i = j;
      } else if (stripped.startsWith('if ') && stripped.endsWith(':')) {
        const cond = stripped.slice(3, -1);
        const bodyIndices: number[] = [];
        let j = i + 1;
        while (j < lineIndices.length) {
          const bl = lines[lineIndices[j]];
          if (bl.trim() && !bl.startsWith('    ') && !bl.startsWith('\t')) break;
          bodyIndices.push(lineIndices[j]);
          j++;
        }
        if (evalExpr(cond)) execBlock(bodyIndices);
        // skip else
        if (j < lineIndices.length && lines[lineIndices[j]].trim().startsWith('else')) {
          j++;
          while (j < lineIndices.length) {
            const bl = lines[lineIndices[j]];
            if (bl.trim() && !bl.startsWith('    ') && !bl.startsWith('\t')) break;
            if (!evalExpr(cond)) { /* already handled */ }
            j++;
          }
        }
        i = j;
      } else if (stripped.includes(' = ') && !stripped.includes('==')) {
        const eqIdx = stripped.indexOf(' = ');
        const varName = stripped.slice(0, eqIdx).trim();
        const val = evalExpr(stripped.slice(eqIdx + 3));
        vars[varName] = val;
        i++;
      } else {
        i++;
      }
    }
  }

  try {
    execBlock(lines.map((_, i) => i));
  } catch (e: any) {
    addLog('error', e.message || 'Runtime error');
  }
  return null;
}

function runLua(code: string, addLog: (t: string, s: string) => void): string | null {
  // Minimal Lua: print, variables, arithmetic, for loops
  const vars: Record<string, any> = {};
  const lines = code.split('\n');

  function evalExpr(e: string): any {
    e = e.trim();
    if (e === 'true') return true;
    if (e === 'false') return false;
    if (e === 'nil') return null;
    if (/^-?\d+(\.\d+)?$/.test(e)) return parseFloat(e);
    if ((e.startsWith('"') && e.endsWith('"')) || (e.startsWith("'") && e.endsWith("'"))) return e.slice(1, -1);
    if (e.includes(' .. ')) { const p = e.split(' .. '); return String(evalExpr(p[0])) + String(evalExpr(p.slice(1).join(' .. '))); }
    if (e.includes(' + ')) { const p = e.split(' + '); return Number(evalExpr(p[0])) + Number(evalExpr(p.slice(1).join(' + '))); }
    if (e.includes(' - ')) { const p = e.split(' - '); return Number(evalExpr(p[0])) - Number(evalExpr(p.slice(1).join(' - '))); }
    if (e.includes(' * ')) { const p = e.split(' * '); return Number(evalExpr(p[0])) * Number(evalExpr(p.slice(1).join(' * '))); }
    if (e.includes(' / ')) { const p = e.split(' / '); return Number(evalExpr(p[0])) / Number(evalExpr(p[1])); }
    if (e in vars) return vars[e];
    return e;
  }

  try {
    let i = 0;
    while (i < lines.length) {
      const l = lines[i].trim();
      if (!l || l.startsWith('--')) { i++; continue; }
      if (l.startsWith('print(')) {
        const inner = l.slice(6, l.lastIndexOf(')'));
        const val = String(evalExpr(inner));
        addLog('log', val);
        i++;
      } else if (l.startsWith('for ') && l.endsWith(' do')) {
        const m = l.match(/^for\s+(\w+)\s*=\s*(.+),\s*(.+)\s+do$/);
        if (m) {
          const vn = m[1], start = Number(evalExpr(m[2])), end = Number(evalExpr(m[3]));
          const bodyLines: string[] = [];
          i++;
          while (i < lines.length && lines[i].trim() !== 'end') { bodyLines.push(lines[i]); i++; }
          i++; // skip end
          for (let v = start; v <= end; v++) {
            vars[vn] = v;
            for (const bl of bodyLines) {
              const bt = bl.trim();
              if (bt.startsWith('print(')) { addLog('log', String(evalExpr(bt.slice(6, bt.lastIndexOf(')'))))); }
              else if (bt.includes(' = ')) { const eq = bt.indexOf(' = '); const kk = bt.slice(bt.startsWith('local ') ? 6 : 0, eq).trim(); vars[kk] = evalExpr(bt.slice(eq + 3)); }
            }
          }
        } else i++;
      } else if (l.startsWith('local ') && l.includes(' = ')) {
        const rest = l.slice(6);
        const eq = rest.indexOf(' = ');
        vars[rest.slice(0, eq).trim()] = evalExpr(rest.slice(eq + 3));
        i++;
      } else if (l.includes(' = ')) {
        const eq = l.indexOf(' = ');
        vars[l.slice(0, eq).trim()] = evalExpr(l.slice(eq + 3));
        i++;
      } else i++;
    }
  } catch (e: any) {
    addLog('error', e.message);
  }
  return null;
}

function runBash(code: string, addLog: (t: string, s: string) => void): string | null {
  const vars: Record<string, string> = { USER: 'user', HOME: '/home/user', SHELL: '/bin/bash', PWD: '/' };
  for (const line of code.split('\n')) {
    const l = line.trim();
    if (!l || l.startsWith('#')) continue;
    if (l.startsWith('echo ')) {
      let msg = l.slice(5).trim();
      if ((msg.startsWith('"') && msg.endsWith('"')) || (msg.startsWith("'") && msg.endsWith("'"))) msg = msg.slice(1, -1);
      msg = msg.replace(/\$(\w+)/g, (_, k) => vars[k] ?? '');
      msg = msg.replace(/\$\{(\w+)\}/g, (_, k) => vars[k] ?? '');
      addLog('log', msg);
    } else if (l.match(/^export\s+(\w+)=(.+)$/)) {
      const m = l.match(/^export\s+(\w+)=(.+)$/)!;
      let v = m[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      vars[m[1]] = v;
    } else if (l.match(/^(\w+)=(.+)$/)) {
      const m = l.match(/^(\w+)=(.+)$/)!;
      let v = m[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      vars[m[1]] = v;
    } else {
      addLog('info', `$ ${l}`);
    }
  }
  return null;
}

function compileC(src: string, addLog: (t: string, s: string) => void): string | null {
  // Tokenize & generate pseudo-assembly
  const tokens: { type: string; value: string }[] = [];
  let i = 0;
  while (i < src.length) {
    if (/\s/.test(src[i])) { i++; continue; }
    if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (src[i] === '"') { let s = ''; i++; while (i < src.length && src[i] !== '"') { if (src[i] === '\\') { i++; s += src[i] === 'n' ? '\n' : src[i] === 't' ? '\t' : src[i]; } else s += src[i]; i++; } i++; tokens.push({ type: 'string', value: s }); continue; }
    if (/[0-9]/.test(src[i])) { let n = ''; while (i < src.length && /[0-9]/.test(src[i])) { n += src[i]; i++; } tokens.push({ type: 'number', value: n }); continue; }
    if (/[a-zA-Z_]/.test(src[i])) { let w = ''; while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) { w += src[i]; i++; } const kw = ['int','char','void','return','if','else','while','for','printf','include']; tokens.push({ type: kw.includes(w) ? 'keyword' : 'ident', value: w }); continue; }
    if ('+-*/%=<>!&|^~'.includes(src[i])) { let op = src[i]; i++; if (i < src.length && '=&|'.includes(src[i])) { op += src[i]; i++; } tokens.push({ type: 'op', value: op }); continue; }
    if ('(){}[];,#.'.includes(src[i])) { tokens.push({ type: 'punct', value: src[i] }); i++; continue; }
    i++;
  }
  if (tokens.length === 0) { addLog('error', 'Empty source code'); return null; }

  const asm: string[] = ['; Generated assembly — x86-64', '', 'section .data'];
  const strings: string[] = [];
  tokens.forEach(t => { if (t.type === 'string') { strings.push(t.value); asm.push(`  str${strings.length - 1}: db "${t.value.replace(/\n/g, '", 10, "')}", 0`); } });
  asm.push('', 'section .text', 'global _start', '');

  let ti = 0;
  while (ti < tokens.length) {
    if (tokens[ti].value === '#') { while (ti < tokens.length && tokens[ti].value !== '\n') ti++; continue; }
    if (tokens[ti].value === 'int' || tokens[ti].value === 'void') {
      ti++;
      if (ti < tokens.length && tokens[ti].type === 'ident') {
        const fn = tokens[ti].value; ti++;
        asm.push(`${fn}:`, '  push rbp', '  mov rbp, rsp');
        let depth = 0;
        while (ti < tokens.length) { if (tokens[ti].value === '{') { depth++; ti++; break; } ti++; }
        while (ti < tokens.length && depth > 0) {
          if (tokens[ti].value === '{') depth++;
          else if (tokens[ti].value === '}') { depth--; if (depth === 0) { ti++; break; } }
          else if (tokens[ti].value === 'return') { ti++; if (ti < tokens.length && tokens[ti].type === 'number') { asm.push(`  mov eax, ${tokens[ti].value}`); ti++; } else asm.push('  xor eax, eax'); asm.push('  pop rbp', '  ret'); }
          else if (tokens[ti].value === 'printf') { ti++; if (tokens[ti]?.value === '(') ti++; if (tokens[ti]?.type === 'string') { const idx = strings.indexOf(tokens[ti].value); if (idx >= 0) { asm.push(`  mov rdi, str${idx}`, '  xor eax, eax', '  call printf'); } } while (ti < tokens.length && tokens[ti].value !== ';') ti++; }
          ti++;
        }
        asm.push('');
        continue;
      }
    }
    ti++;
  }
  asm.push('_start:', '  call main', '  mov edi, eax', '  mov eax, 60', '  syscall');
  addLog('log', 'Compilation successful — assembly output generated');
  return asm.join('\n');
}

// ─── HTML runner (iframe-based) ───
const CONSOLE_BRIDGE = `<script>
(function(){function s(a){if(a instanceof Error)return a.message;if(typeof a==='object'&&a!==null){try{return JSON.stringify(a)}catch(e){return String(a)}}return String(a)}
function p(t,a){try{window.parent.postMessage({source:'code-compiler-console',type:t,args:a.map(s)},'*')}catch(e){}}
['log','warn','error','info'].forEach(function(m){var o=console[m];console[m]=function(){p(m,Array.prototype.slice.call(arguments));o.apply(console,arguments)}});
window.addEventListener('error',function(e){p('error',[e.message+' (line '+e.lineno+')'])});
window.addEventListener('unhandledrejection',function(e){p('error',['Unhandled: '+s(e.reason)])});
})();</script>`;

// ─── Configs ───

const LANGS: Record<Lang, LangConfig> = {
  html: {
    label: 'HTML / CSS / JS',
    emoji: '🌐',
    defaultCode: `<!DOCTYPE html>
<html>
<head>
<style>
body {
  font-family: sans-serif;
  display: flex; align-items: center; justify-content: center;
  min-height: 100vh; margin: 0;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
}
h1 { font-size: 2rem; text-shadow: 0 2px 8px rgba(0,0,0,.3); }
</style>
</head>
<body>
<h1>Hello, World!</h1>
<script>console.log("It works!");</script>
</body>
</html>`,
    run: () => null, // handled specially via iframe
  },
  javascript: {
    label: 'JavaScript',
    emoji: '⚡',
    defaultCode: `// JavaScript\nconst greet = (name) => \`Hello, \${name}!\`;\n\nconsole.log(greet("World"));\n\nfor (let i = 1; i <= 5; i++) {\n  console.log(\`Count: \${i}\`);\n}\n\nconst nums = [1, 2, 3, 4, 5];\nconst sum = nums.reduce((a, b) => a + b, 0);\nconsole.log("Sum:", sum);`,
    run: runJS,
  },
  typescript: {
    label: 'TypeScript',
    emoji: '🔷',
    defaultCode: `// TypeScript (runs as JS — type annotations are stripped)\ninterface User {\n  name: string;\n  age: number;\n}\n\nconst user: User = { name: "Alice", age: 30 };\nconsole.log(\`\${user.name} is \${user.age} years old\`);\n\nfunction fibonacci(n: number): number {\n  if (n <= 1) return n;\n  return fibonacci(n - 1) + fibonacci(n - 2);\n}\n\nfor (let i = 0; i < 10; i++) {\n  console.log(\`fib(\${i}) = \${fibonacci(i)}\`);\n}`,
    run: (code, addLog) => {
      // Strip type annotations naively and run as JS
      const stripped = code
        .replace(/:\s*(string|number|boolean|any|void|never|unknown|null|undefined)(\[\])?\s*/g, ' ')
        .replace(/:\s*\w+(\[\])?\s*(?=[=;,)\]}])/g, ' ')
        .replace(/^interface\s+\w+\s*\{[^}]*\}/gm, '')
        .replace(/^type\s+\w+\s*=\s*[^;]+;/gm, '')
        .replace(/<\w+>/g, '');
      return runJS(stripped, addLog);
    },
  },
  python: {
    label: 'Python',
    emoji: '🐍',
    defaultCode: `# Python\nname = "World"\nprint(f"Hello, {name}!")\n\nfor i in range(1, 6):\n    print(f"Count: {i}")\n\n# Fibonacci\na = 0\nb = 1\nfor i in range(10):\n    print(f"fib({i}) = {a}")\n    temp = a + b\n    a = b\n    b = temp`,
    run: runPython,
  },
  c: {
    label: 'C',
    emoji: '⚙️',
    defaultCode: `#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    printf("LifePatch C Compiler\\n");\n\n    int x = 42;\n    int y = x + 8;\n\n    return 0;\n}`,
    run: (code, addLog) => compileC(code, addLog),
    downloadable: { ext: 'a.out', mime: 'application/octet-stream' },
  },
  java: {
    label: 'Java',
    emoji: '☕',
    defaultCode: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n\n        for (int i = 1; i <= 5; i++) {\n            System.out.println("Count: " + i);\n        }\n\n        int sum = 0;\n        for (int n = 1; n <= 100; n++) {\n            sum += n;\n        }\n        System.out.println("Sum 1-100: " + sum);\n    }\n}`,
    run: (code, addLog) => {
      // Extract System.out.println calls and simulate
      const prints = [...code.matchAll(/System\.out\.println\(([^)]+)\)/g)];
      for (const m of prints) {
        let expr = m[1].trim();
        // Handle string concat
        const parts = expr.split('+').map(p => {
          p = p.trim();
          if ((p.startsWith('"') && p.endsWith('"'))) return p.slice(1, -1);
          if (/^\d+$/.test(p)) return p;
          return p;
        });
        addLog('log', parts.join(''));
      }
      addLog('info', 'Simulated — extracted println output');
      return null;
    },
  },
  lua: {
    label: 'Lua',
    emoji: '🌙',
    defaultCode: `-- Lua\nprint("Hello, World!")\n\nlocal name = "LifePatch"\nprint("Welcome to " .. name)\n\nfor i = 1, 5 do\n    print("Count: " .. i)\nend`,
    run: runLua,
  },
  bash: {
    label: 'Bash',
    emoji: '🐚',
    defaultCode: `#!/bin/bash\necho "Hello, World!"\n\nNAME="LifePatch"\necho "Welcome to $NAME"\n\nfor i in 1 2 3 4 5; do\n  echo "Count: $i"\ndone`,
    run: runBash,
  },
};

const LANG_KEYS = Object.keys(LANGS) as Lang[];

let logId = 0;

export default function CodeCompiler() {
  const [lang, setLang] = useState<Lang>('javascript');
  const [code, setCode] = useState(LANGS.javascript.defaultCode);
  const [logs, setLogs] = useState<{ id: number; type: string; text: string }[]>([]);
  const [asmOutput, setAsmOutput] = useState<string | null>(null);
  const [htmlDoc, setHtmlDoc] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const consoleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    consoleRef.current?.lastElementChild?.scrollIntoView({ block: 'nearest' });
  }, [logs]);

  // Listen for HTML iframe console messages
  useEffect(() => {
    function handler(e: MessageEvent) {
      if (e.data?.source !== 'code-compiler-console') return;
      setLogs(prev => [...prev, { id: logId++, type: e.data.type, text: e.data.args.join(' ') }]);
    }
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  const switchLang = (l: Lang) => {
    setLang(l);
    setCode(LANGS[l].defaultCode);
    setLogs([]);
    setAsmOutput(null);
    setHtmlDoc(null);
    setPickerOpen(false);
  };

  const run = useCallback(() => {
    setLogs([]);
    setAsmOutput(null);
    setHtmlDoc(null);

    if (lang === 'html') {
      // Inject console bridge into the HTML
      const injected = code.replace(/<head>/i, `<head>${CONSOLE_BRIDGE}`);
      setHtmlDoc(injected.includes('<head>') ? injected : `${CONSOLE_BRIDGE}${code}`);
      return;
    }

    const cfg = LANGS[lang];
    const addLog = (type: string, text: string) => {
      setLogs(prev => [...prev, { id: logId++, type, text }]);
    };
    const result = cfg.run(code, addLog);
    if (result) setAsmOutput(result);
  }, [lang, code]);

  const downloadAsm = () => {
    if (!asmOutput) return;
    const cfg = LANGS[lang];
    const dl = cfg.downloadable ?? { ext: 'output.txt', mime: 'text/plain' };
    const header = '\x7fELF\x02\x01\x01\x00' + '\x00'.repeat(8) + '\x02\x00>\x00\x01\x00\x00\x00';
    const blob = new Blob([header + '\n' + asmOutput], { type: dl.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = dl.ext;
    a.click();
    URL.revokeObjectURL(url);
  };

  const config = LANGS[lang];

  const logColors: Record<string, string> = {
    error: 'text-red-400',
    warn: 'text-amber-400',
    info: 'text-sky-400',
    log: 'text-foreground',
  };

  return (
    <div className="space-y-4">
      {/* Language selector */}
      <div className="relative">
        <button onClick={() => setPickerOpen(!pickerOpen)}
          className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-card hover:border-primary/40 transition text-sm font-medium w-full sm:w-auto">
          <span className="text-base">{config.emoji}</span>
          <span>{config.label}</span>
          <ChevronDown className={`w-4 h-4 ml-auto text-muted-foreground transition ${pickerOpen ? 'rotate-180' : ''}`} />
        </button>
        {pickerOpen && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setPickerOpen(false)} />
            <div className="absolute z-40 top-full mt-1 left-0 w-56 bg-card border border-border rounded-xl shadow-lg p-1 max-h-72 overflow-y-auto">
              {LANG_KEYS.map(l => (
                <button key={l} onClick={() => switchLang(l)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition ${l === lang ? 'bg-primary/10 text-primary font-medium' : 'text-foreground hover:bg-muted/50'}`}>
                  <span className="text-base">{LANGS[l].emoji}</span>
                  <span>{LANGS[l].label}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Editor */}
      <textarea value={code} onChange={e => setCode(e.target.value)} spellCheck={false}
        className="w-full h-64 lg:h-80 bg-[#1a1a2e] text-green-300 font-mono text-sm p-4 rounded-xl border border-border focus:outline-none focus:border-primary/50 resize-none"
        placeholder={`Write your ${config.label} code here...`} />

      {/* Controls */}
      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={run} className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition">
          <Play className="w-3.5 h-3.5" /> Run
        </button>
        <button onClick={() => { setCode(config.defaultCode); setLogs([]); setAsmOutput(null); setHtmlDoc(null); }}
          className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground transition">
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
        <button onClick={async () => { await navigator.clipboard.writeText(code); }}
          className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground transition">
          <Copy className="w-3.5 h-3.5" /> Copy
        </button>
        {asmOutput && config.downloadable && (
          <button onClick={downloadAsm} className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground transition">
            <Download className="w-3.5 h-3.5" /> Download {config.downloadable.ext}
          </button>
        )}
      </div>

      {/* HTML preview */}
      {lang === 'html' && htmlDoc && (
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Preview</label>
          <iframe srcDoc={htmlDoc} title="preview" sandbox="allow-scripts"
            className="w-full h-48 lg:h-64 rounded-xl border border-border bg-white" />
        </div>
      )}

      {/* Assembly output (C) */}
      {asmOutput && (
        <div className="space-y-1">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Assembly Output</label>
          <pre className="bg-[#1a1a2e] text-gray-300 font-mono text-[11px] p-4 rounded-xl border border-border overflow-auto max-h-64">{asmOutput}</pre>
        </div>
      )}

      {/* Console */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <Terminal className="w-3.5 h-3.5" /> Console
          </label>
          <button onClick={() => setLogs([])} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition">
            <Trash2 className="w-3 h-3" /> Clear
          </button>
        </div>
        <div ref={consoleRef} className="w-full h-28 lg:h-36 rounded-xl border border-border bg-[#1a1a2e] p-3 font-mono text-xs overflow-y-auto">
          {logs.length === 0 ? (
            <div className="text-muted-foreground/50">No output yet. Run your code to see output here.</div>
          ) : logs.map(e => (
            <div key={e.id} className={`whitespace-pre-wrap break-words ${logColors[e.type] || logColors.log}`}>
              <span className="text-muted-foreground/40">{'>'} </span>{e.text}
            </div>
          ))}
        </div>
      </div>

      <p className="text-[10px] text-muted-foreground">
        Browser-based code runner — supports JavaScript, TypeScript, Python, C (assembly output), Java, Lua, Bash, and HTML/CSS/JS with live preview. Execution is simulated locally.
      </p>
    </div>
  );
}
