import { useState, useRef, useEffect, useCallback } from 'react';

interface FsNode {
  type: 'file' | 'dir';
  content?: string;
  children?: Record<string, FsNode>;
  created: number;
}

function makeDir(children: Record<string, FsNode> = {}): FsNode {
  return { type: 'dir', children, created: Date.now() };
}
function makeFile(content = ''): FsNode {
  return { type: 'file', content, created: Date.now() };
}

function initFs(): FsNode {
  return makeDir({
    bin: makeDir({
      'ls': makeFile('#!/bin/ls'),
      'cat': makeFile('#!/bin/cat'),
      'mkdir': makeFile('#!/bin/mkdir'),
      'rm': makeFile('#!/bin/rm'),
      'cp': makeFile('#!/bin/cp'),
      'mv': makeFile('#!/bin/mv'),
      'echo': makeFile('#!/bin/echo'),
      'bash': makeFile('#!/bin/bash'),
    }),
    boot: makeDir({
      'vmlinuz': makeFile('[kernel image]'),
      'initrd.img': makeFile('[initial ramdisk]'),
    }),
    dev: makeDir({
      'null': makeFile(''),
      'zero': makeFile(''),
      'random': makeFile(''),
    }),
    etc: makeDir({
      'hostname': makeFile('lifepatch'),
      'passwd': makeFile('root:x:0:0:root:/root:/bin/bash\nuser:x:1000:1000:user:/home/user:/bin/bash'),
      'shadow': makeFile('[restricted]'),
      'group': makeFile('root:x:0:\nuser:x:1000:'),
      'os-release': makeFile('NAME="LifePatch Linux"\nVERSION="1.0"\nID=lifepatch\nPRETTY_NAME="LifePatch Linux 1.0"'),
      'fstab': makeFile('/dev/sda1  /  ext4  defaults  0  1'),
      'hosts': makeFile('127.0.0.1  localhost\n127.0.1.1  lifepatch'),
      'resolv.conf': makeFile('nameserver 8.8.8.8\nnameserver 8.8.4.4'),
    }),
    home: makeDir({
      user: makeDir({
        '.bashrc': makeFile('# ~/.bashrc\nexport PS1="user@lifepatch:~$ "\nalias ll="ls -la"\nalias la="ls -a"'),
        '.profile': makeFile('# ~/.profile\nexport PATH="/usr/local/bin:/usr/bin:/bin"'),
        '.vimrc': makeFile('" ~/.vimrc\nset number\nset tabstop=4'),
        'readme.txt': makeFile('Welcome to LifePatch Linux Terminal!\nThis is a simulated Unix filesystem.\nFeel free to explore and create files.'),
      }),
    }),
    lib: makeDir({
      'libc.so.6': makeFile('[shared library]'),
      'libm.so.6': makeFile('[shared library]'),
      'libpthread.so.0': makeFile('[shared library]'),
    }),
    lib64: makeDir({
      'ld-linux-x86-64.so.2': makeFile('[dynamic linker]'),
    }),
    media: makeDir(),
    mnt: makeDir(),
    opt: makeDir(),
    proc: makeDir({
      'cpuinfo': makeFile('processor\t: 0\nmodel name\t: LifePatch Virtual CPU\ncpu MHz\t\t: 3000.000\ncache size\t: 8192 KB'),
      'meminfo': makeFile('MemTotal:       16384000 kB\nMemFree:         8192000 kB\nMemAvailable:   12288000 kB'),
      'version': makeFile('Linux version 6.1.0-lifepatch (gcc 12.2.0)'),
      'uptime': makeFile('86400.00 172800.00'),
    }),
    root: makeDir({
      '.bashrc': makeFile('# root bashrc'),
    }),
    run: makeDir(),
    sbin: makeDir({
      'init': makeFile('#!/sbin/init'),
      'shutdown': makeFile('#!/sbin/shutdown'),
    }),
    srv: makeDir(),
    sys: makeDir(),
    tmp: makeDir(),
    usr: makeDir({
      bin: makeDir({
        'python3': makeFile('#!/usr/bin/python3'),
        'gcc': makeFile('#!/usr/bin/gcc'),
        'make': makeFile('#!/usr/bin/make'),
        'git': makeFile('#!/usr/bin/git'),
        'vim': makeFile('#!/usr/bin/vim'),
        'nano': makeFile('#!/usr/bin/nano'),
      }),
      lib: makeDir(),
      local: makeDir({
        bin: makeDir(),
        lib: makeDir(),
        share: makeDir(),
      }),
      share: makeDir({
        man: makeDir(),
        doc: makeDir(),
      }),
      include: makeDir(),
    }),
    var: makeDir({
      log: makeDir({
        'syslog': makeFile('[INFO] System started\n[INFO] All services running\n[INFO] Network interfaces configured'),
        'auth.log': makeFile('[INFO] user logged in'),
        'kern.log': makeFile('[INFO] Kernel initialized'),
      }),
      tmp: makeDir(),
      cache: makeDir(),
      mail: makeDir(),
    }),
  });
}

function resolvePath(root: FsNode, cwd: string[], path: string): { node: FsNode | null; parts: string[] } {
  let parts: string[];
  if (path.startsWith('/')) {
    parts = path.split('/').filter(Boolean);
  } else {
    parts = [...cwd, ...path.split('/').filter(Boolean)];
  }
  // resolve . and ..
  const resolved: string[] = [];
  for (const p of parts) {
    if (p === '.') continue;
    if (p === '..') { resolved.pop(); continue; }
    resolved.push(p);
  }
  let node: FsNode | null = root;
  for (const seg of resolved) {
    if (!node || node.type !== 'dir' || !node.children?.[seg]) { node = null; break; }
    node = node.children[seg];
  }
  return { node, parts: resolved };
}

function getParent(root: FsNode, parts: string[]): { parent: FsNode | null; name: string } {
  if (parts.length === 0) return { parent: null, name: '' };
  const parentParts = parts.slice(0, -1);
  const { node } = resolvePath(root, [], '/' + parentParts.join('/'));
  return { parent: node, name: parts[parts.length - 1] };
}

function pathStr(parts: string[]) {
  return '/' + parts.join('/');
}

function formatDate(ts: number) {
  const d = new Date(ts);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[d.getMonth()]} ${String(d.getDate()).padStart(2,' ')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

type Line = { text: string; color?: string };

export default function LinuxTerminal() {
  const [fs, setFs] = useState<FsNode>(initFs);
  const [cwd, setCwd] = useState<string[]>([]);
  const [history, setHistory] = useState<Line[]>([
    { text: 'LifePatch Linux Terminal v1.0', color: 'text-green-400' },
    { text: 'Type "help" for available commands.\n', color: 'text-muted-foreground' },
  ]);
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [history]);

  const prompt = useCallback(() => {
    const cur = pathStr(cwd);
    const display = cur === '/' ? '/' : cur;
    return `user@lifepatch:${display}$ `;
  }, [cwd]);

  const out = useCallback((text: string, color?: string) => {
    setHistory(h => [...h, { text, color }]);
  }, []);

  const exec = useCallback((cmd: string) => {
    const trimmed = cmd.trim();
    out(prompt() + trimmed, 'text-foreground');
    if (!trimmed) return;

    setCmdHistory(h => [...h, trimmed]);
    setHistIdx(-1);

    const [command, ...args] = trimmed.split(/\s+/);
    const arg = args.join(' ');

    switch (command) {
      case 'help': {
        out('Available commands:', 'text-green-400');
        const cmds = [
          ['ls [path]', 'List directory contents'],
          ['ls -la [path]', 'List with details'],
          ['cd <path>', 'Change directory'],
          ['pwd', 'Print working directory'],
          ['cat <file>', 'Display file contents'],
          ['touch <file>', 'Create empty file'],
          ['mkdir <dir>', 'Create directory'],
          ['rm <file>', 'Remove file'],
          ['rm -r <dir>', 'Remove directory recursively'],
          ['echo <text> > <file>', 'Write text to file'],
          ['echo <text> >> <file>', 'Append text to file'],
          ['echo <text>', 'Print text'],
          ['cp <src> <dest>', 'Copy file'],
          ['mv <src> <dest>', 'Move/rename file'],
          ['find <path> -name <pattern>', 'Search for files'],
          ['wc <file>', 'Count lines, words, chars'],
          ['head <file>', 'Show first 10 lines'],
          ['tail <file>', 'Show last 10 lines'],
          ['whoami', 'Print current user'],
          ['hostname', 'Print hostname'],
          ['date', 'Print current date'],
          ['uname -a', 'Print system info'],
          ['tree [path]', 'Show directory tree'],
          ['clear', 'Clear terminal'],
          ['reset', 'Reset filesystem'],
        ];
        cmds.forEach(([c, d]) => out(`  ${c.padEnd(28)} ${d}`, 'text-muted-foreground'));
        break;
      }

      case 'ls': {
        const showAll = args.includes('-l') || args.includes('-la') || args.includes('-al') || args.includes('-a');
        const showLong = args.includes('-l') || args.includes('-la') || args.includes('-al');
        const pathArg = args.filter(a => !a.startsWith('-'))[0] || '.';
        const { node } = resolvePath(fs, cwd, pathArg);
        if (!node) { out(`ls: cannot access '${pathArg}': No such file or directory`, 'text-red-400'); break; }
        if (node.type === 'file') { out(pathArg); break; }
        const entries = Object.entries(node.children || {}).filter(([n]) => showAll || !n.startsWith('.'));
        if (showLong) {
          entries.forEach(([name, n]) => {
            const perm = n.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--';
            const size = n.type === 'file' ? String(n.content?.length ?? 0).padStart(6) : '  4096';
            const c = n.type === 'dir' ? 'text-blue-400' : 'text-foreground';
            out(`${perm} user user ${size} ${formatDate(n.created)} ${name}`, c);
          });
        } else {
          const names = entries.map(([name, n]) => n.type === 'dir' ? `\x1b[blue]${name}/` : name);
          out(names.join('  '));
        }
        break;
      }

      case 'cd': {
        if (!arg || arg === '~') { setCwd([]); break; }
        const target = arg === '-' ? '/' : arg.replace(/^~/, '/home/user');
        const { node, parts } = resolvePath(fs, cwd, target);
        if (!node) { out(`cd: ${arg}: No such file or directory`, 'text-red-400'); break; }
        if (node.type !== 'dir') { out(`cd: ${arg}: Not a directory`, 'text-red-400'); break; }
        setCwd(parts);
        break;
      }

      case 'pwd':
        out(pathStr(cwd));
        break;

      case 'cat': {
        if (!arg) { out('cat: missing operand', 'text-red-400'); break; }
        const { node } = resolvePath(fs, cwd, arg);
        if (!node) { out(`cat: ${arg}: No such file or directory`, 'text-red-400'); break; }
        if (node.type === 'dir') { out(`cat: ${arg}: Is a directory`, 'text-red-400'); break; }
        out(node.content || '');
        break;
      }

      case 'touch': {
        if (!arg) { out('touch: missing operand', 'text-red-400'); break; }
        const { parts } = resolvePath(fs, cwd, arg);
        const { parent, name } = getParent(fs, parts);
        if (!parent || parent.type !== 'dir') { out(`touch: cannot touch '${arg}': No such file or directory`, 'text-red-400'); break; }
        if (!parent.children![name]) {
          setFs(prev => { const copy = structuredClone(prev); const { parent: p } = getParent(copy, parts); p!.children![name] = makeFile(''); return copy; });
        }
        break;
      }

      case 'mkdir': {
        const dirArg = args.filter(a => !a.startsWith('-'))[0];
        if (!dirArg) { out('mkdir: missing operand', 'text-red-400'); break; }
        const { parts } = resolvePath(fs, cwd, dirArg);
        const { parent, name } = getParent(fs, parts);
        if (!parent || parent.type !== 'dir') { out(`mkdir: cannot create directory '${dirArg}': No such file or directory`, 'text-red-400'); break; }
        if (parent.children![name]) { out(`mkdir: cannot create directory '${dirArg}': File exists`, 'text-red-400'); break; }
        setFs(prev => { const copy = structuredClone(prev); const { parent: p } = getParent(copy, parts); p!.children![name] = makeDir(); return copy; });
        break;
      }

      case 'rm': {
        const recursive = args.includes('-r') || args.includes('-rf') || args.includes('-fr');
        const target = args.filter(a => !a.startsWith('-'))[0];
        if (!target) { out('rm: missing operand', 'text-red-400'); break; }
        const { node, parts } = resolvePath(fs, cwd, target);
        if (!node) { out(`rm: cannot remove '${target}': No such file or directory`, 'text-red-400'); break; }
        if (node.type === 'dir' && !recursive) { out(`rm: cannot remove '${target}': Is a directory`, 'text-red-400'); break; }
        setFs(prev => { const copy = structuredClone(prev); const { parent: p, name } = getParent(copy, parts); if (p) delete p.children![name]; return copy; });
        break;
      }

      case 'echo': {
        const appendMatch = arg.match(/^(.*?)\s*>>\s*(.+)$/);
        const writeMatch = arg.match(/^(.*?)\s*>\s*(.+)$/);
        if (appendMatch) {
          const [, text, file] = appendMatch;
          const content = text.replace(/^["']|["']$/g, '');
          const { parts } = resolvePath(fs, cwd, file.trim());
          const { parent, name } = getParent(fs, parts);
          if (!parent || parent.type !== 'dir') { out(`bash: ${file}: No such file or directory`, 'text-red-400'); break; }
          setFs(prev => {
            const copy = structuredClone(prev);
            const { parent: p } = getParent(copy, parts);
            const existing = p!.children![name];
            if (existing && existing.type === 'file') { existing.content = (existing.content || '') + content + '\n'; }
            else { p!.children![name] = makeFile(content + '\n'); }
            return copy;
          });
        } else if (writeMatch) {
          const [, text, file] = writeMatch;
          const content = text.replace(/^["']|["']$/g, '');
          const { parts } = resolvePath(fs, cwd, file.trim());
          const { parent, name } = getParent(fs, parts);
          if (!parent || parent.type !== 'dir') { out(`bash: ${file}: No such file or directory`, 'text-red-400'); break; }
          setFs(prev => { const copy = structuredClone(prev); const { parent: p } = getParent(copy, parts); p!.children![name] = makeFile(content + '\n'); return copy; });
        } else {
          out(arg.replace(/^["']|["']$/g, ''));
        }
        break;
      }

      case 'cp': {
        if (args.length < 2) { out('cp: missing operand', 'text-red-400'); break; }
        const [src, dest] = args;
        const { node: srcNode } = resolvePath(fs, cwd, src);
        if (!srcNode || srcNode.type !== 'file') { out(`cp: cannot copy '${src}': No such file`, 'text-red-400'); break; }
        const { parts: destParts } = resolvePath(fs, cwd, dest);
        const { parent: destParent, name: destName } = getParent(fs, destParts);
        if (!destParent || destParent.type !== 'dir') { out(`cp: cannot create '${dest}'`, 'text-red-400'); break; }
        setFs(prev => { const copy = structuredClone(prev); const { parent: p } = getParent(copy, destParts); p!.children![destName] = makeFile(srcNode.content || ''); return copy; });
        break;
      }

      case 'mv': {
        if (args.length < 2) { out('mv: missing operand', 'text-red-400'); break; }
        const [src, dest] = args;
        const { node: srcNode, parts: srcParts } = resolvePath(fs, cwd, src);
        if (!srcNode) { out(`mv: cannot stat '${src}': No such file or directory`, 'text-red-400'); break; }
        const { parts: destParts } = resolvePath(fs, cwd, dest);
        const { parent: destParent, name: destName } = getParent(fs, destParts);
        if (!destParent || destParent.type !== 'dir') { out(`mv: cannot move to '${dest}'`, 'text-red-400'); break; }
        setFs(prev => {
          const copy = structuredClone(prev);
          const { parent: sp, name: sn } = getParent(copy, srcParts);
          const moved = sp!.children![sn];
          delete sp!.children![sn];
          const { parent: dp } = getParent(copy, destParts);
          dp!.children![destName] = moved;
          return copy;
        });
        break;
      }

      case 'find': {
        const pathArg = args[0] || '.';
        const nameIdx = args.indexOf('-name');
        const pattern = nameIdx >= 0 ? args[nameIdx + 1] : '*';
        const { node } = resolvePath(fs, cwd, pathArg);
        if (!node || node.type !== 'dir') { out(`find: '${pathArg}': No such directory`, 'text-red-400'); break; }
        const regex = new RegExp('^' + (pattern || '*').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
        const results: string[] = [];
        const walk = (n: FsNode, p: string) => {
          if (n.type === 'dir' && n.children) {
            for (const [name, child] of Object.entries(n.children)) {
              const full = p + '/' + name;
              if (regex.test(name)) results.push(full);
              if (child.type === 'dir') walk(child, full);
            }
          }
        };
        walk(node, pathArg === '.' ? '.' : pathArg);
        results.forEach(r => out(r));
        if (results.length === 0) out('(no matches)','text-muted-foreground');
        break;
      }

      case 'wc': {
        if (!arg) { out('wc: missing operand', 'text-red-400'); break; }
        const { node } = resolvePath(fs, cwd, arg);
        if (!node || node.type !== 'file') { out(`wc: ${arg}: No such file`, 'text-red-400'); break; }
        const c = node.content || '';
        const lines = c.split('\n').length - (c.endsWith('\n') ? 1 : 0);
        const words = c.split(/\s+/).filter(Boolean).length;
        out(`  ${lines}  ${words}  ${c.length} ${arg}`);
        break;
      }

      case 'head': {
        if (!arg) { out('head: missing operand', 'text-red-400'); break; }
        const { node } = resolvePath(fs, cwd, arg);
        if (!node || node.type !== 'file') { out(`head: ${arg}: No such file`, 'text-red-400'); break; }
        (node.content || '').split('\n').slice(0, 10).forEach(l => out(l));
        break;
      }

      case 'tail': {
        if (!arg) { out('tail: missing operand', 'text-red-400'); break; }
        const { node } = resolvePath(fs, cwd, arg);
        if (!node || node.type !== 'file') { out(`tail: ${arg}: No such file`, 'text-red-400'); break; }
        (node.content || '').split('\n').slice(-10).forEach(l => out(l));
        break;
      }

      case 'whoami':
        out('user');
        break;

      case 'hostname':
        out('lifepatch');
        break;

      case 'date':
        out(new Date().toString());
        break;

      case 'uname':
        out('LifePatch Linux 1.0 x86_64 GNU/Linux');
        break;

      case 'tree': {
        const pathArg = arg || '.';
        const { node } = resolvePath(fs, cwd, pathArg);
        if (!node || node.type !== 'dir') { out(`tree: '${pathArg}': No such directory`, 'text-red-400'); break; }
        let dirs = 0, files = 0;
        const printTree = (n: FsNode, prefix: string) => {
          if (n.type !== 'dir' || !n.children) return;
          const entries = Object.entries(n.children).sort(([a],[b]) => a.localeCompare(b));
          entries.forEach(([name, child], i) => {
            const isLast = i === entries.length - 1;
            const connector = isLast ? '└── ' : '├── ';
            const c = child.type === 'dir' ? 'text-blue-400' : 'text-foreground';
            out(prefix + connector + name + (child.type === 'dir' ? '/' : ''), c);
            if (child.type === 'dir') { dirs++; printTree(child, prefix + (isLast ? '    ' : '│   ')); }
            else files++;
          });
        };
        out(pathArg === '.' ? '.' : pathArg, 'text-blue-400');
        printTree(node, '');
        out(`\n${dirs} directories, ${files} files`, 'text-muted-foreground');
        break;
      }

      case 'clear':
        setHistory([]);
        setCwd([]);
        break;

      case 'reset':
        setFs(initFs());
        setCwd([]);
        setHistory([]);
        out('Filesystem reset.', 'text-green-400');
        break;

      default:
        out(`bash: ${command}: command not found`, 'text-red-400');
    }
  }, [fs, cwd, prompt, out]);

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      exec(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length > 0) {
        const idx = histIdx < 0 ? cmdHistory.length - 1 : Math.max(0, histIdx - 1);
        setHistIdx(idx);
        setInput(cmdHistory[idx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx >= 0) {
        const idx = histIdx + 1;
        if (idx >= cmdHistory.length) { setHistIdx(-1); setInput(''); }
        else { setHistIdx(idx); setInput(cmdHistory[idx]); }
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Simple tab completion
      const parts = input.split(/\s+/);
      const last = parts[parts.length - 1];
      if (!last) return;
      const slashIdx = last.lastIndexOf('/');
      const dirPath = slashIdx >= 0 ? last.slice(0, slashIdx) || '/' : '.';
      const prefix = slashIdx >= 0 ? last.slice(slashIdx + 1) : last;
      const { node } = resolvePath(fs, cwd, dirPath);
      if (node?.type === 'dir' && node.children) {
        const matches = Object.keys(node.children).filter(n => n.startsWith(prefix));
        if (matches.length === 1) {
          const completed = slashIdx >= 0 ? last.slice(0, slashIdx + 1) + matches[0] : matches[0];
          const isDir = node.children[matches[0]].type === 'dir';
          parts[parts.length - 1] = completed + (isDir ? '/' : '');
          setInput(parts.join(' '));
        } else if (matches.length > 1) {
          out(prompt() + input);
          out(matches.join('  '), 'text-muted-foreground');
        }
      }
    }
  };

  return (
    <div className="space-y-3">
      <div
        className="bg-[#1a1a2e] border border-border rounded-xl overflow-hidden font-mono text-sm cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        {/* Title bar */}
        <div className="flex items-center gap-2 px-4 py-2 bg-[#16162a] border-b border-white/5">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <span className="text-[11px] text-gray-400 ml-2">user@lifepatch: {pathStr(cwd) === '/home/user' ? '~' : pathStr(cwd)}</span>
        </div>

        {/* Output */}
        <div ref={scrollRef} className="h-[420px] overflow-y-auto p-4 space-y-0.5">
          {history.map((line, i) => (
            <pre key={i} className={`whitespace-pre-wrap break-all text-[13px] leading-relaxed ${line.color || 'text-gray-200'}`}>
              {line.text.includes('\x1b[blue]')
                ? line.text.split(/(\x1b\[blue\][^\s]+)/).map((seg, j) =>
                    seg.startsWith('\x1b[blue]')
                      ? <span key={j} className="text-blue-400">{seg.replace('\x1b[blue]', '')}</span>
                      : <span key={j}>{seg}</span>
                  )
                : line.text}
            </pre>
          ))}
          <div className="flex items-center">
            <span className="text-green-400 text-[13px] shrink-0">{prompt()}</span>
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              className="flex-1 bg-transparent text-gray-200 text-[13px] outline-none caret-green-400 font-mono"
              autoFocus
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </div>
      </div>
      <p className="text-[11px] text-muted-foreground text-center">
        Simulated Unix terminal — files are stored in your browser session. Type <span className="text-primary font-medium">help</span> for commands.
      </p>
    </div>
  );
}
