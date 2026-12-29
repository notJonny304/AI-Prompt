import { useState, useRef, useCallback, useEffect } from 'react';
import { Play, RotateCcw, Copy, Check, Trash2, FileCode, Palette, Braces, Terminal } from 'lucide-react';

const DEFAULT_HTML = `<h1>Hello, World!</h1>`;

const DEFAULT_CSS = `body {
  font-family: sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  margin: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}
h1 { font-size: 2rem; text-shadow: 0 2px 8px rgba(0,0,0,.3); }`;

const DEFAULT_JS = `console.log("It works!");`;

const FILES = [
  { key: 'html', label: 'HTML', ext: 'index.html', icon: FileCode },
  { key: 'css', label: 'CSS', ext: 'style.css', icon: Palette },
  { key: 'js', label: 'JS', ext: 'script.js', icon: Braces },
];

// Injected into the iframe's <head> so console calls and runtime errors
// get forwarded back to the parent window for display in our console panel.
const CONSOLE_BRIDGE = `
<script>
(function () {
  function serialize(arg) {
    if (arg instanceof Error) return arg.message;
    if (typeof arg === 'object' && arg !== null) {
      try { return JSON.stringify(arg); } catch (e) { return String(arg); }
    }
    return String(arg);
  }
  function post(type, args) {
    try {
      window.parent.postMessage(
        { source: 'html-compiler-console', type: type, args: args.map(serialize) },
        '*'
      );
    } catch (e) {}
  }
  ['log', 'warn', 'error', 'info'].forEach(function (method) {
    var original = console[method];
    console[method] = function () {
      post(method, Array.prototype.slice.call(arguments));
      original.apply(console, arguments);
    };
  });
  window.addEventListener('error', function (e) {
    post('error', [e.message + ' (line ' + e.lineno + ')']);
  });
  window.addEventListener('unhandledrejection', function (e) {
    post('error', ['Unhandled promise rejection: ' + serialize(e.reason)]);
  });
})();
</script>
`;

function buildSrcDoc(html, css, js) {
  return `<!DOCTYPE html>
<html>
<head>
${CONSOLE_BRIDGE}
<style>
${css}
</style>
</head>
<body>
${html}
<script>
try {
${js}
} catch (e) {
  console.error(e.message);
}
</script>
</body>
</html>`;
}

let logId = 0;

export default function HTMLCompiler() {
  const [files, setFiles] = useState({ html: DEFAULT_HTML, css: DEFAULT_CSS, js: DEFAULT_JS });
  const [activeTab, setActiveTab] = useState('html');
  const [srcDoc, setSrcDoc] = useState(() => buildSrcDoc(DEFAULT_HTML, DEFAULT_CSS, DEFAULT_JS));
  const [logs, setLogs] = useState<{ id: number; type: string; text: string }[]>([]);
  const [copied, setCopied] = useState(false);
  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleMessage(event) {
      if (!event.data || event.data.source !== 'html-compiler-console') return;
      setLogs((prev) => [
        ...prev,
        { id: logId++, type: event.data.type, text: event.data.args.join(' ') },
      ]);
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ block: 'nearest' });
  }, [logs]);

  const run = useCallback(() => {
    setLogs([]);
    setSrcDoc(buildSrcDoc(files.html, files.css, files.js));
  }, [files]);

  const reset = () => {
    setFiles({ html: DEFAULT_HTML, css: DEFAULT_CSS, js: DEFAULT_JS });
    setLogs([]);
    setSrcDoc(buildSrcDoc(DEFAULT_HTML, DEFAULT_CSS, DEFAULT_JS));
  };

  const copy = async () => {
    await navigator.clipboard.writeText(files[activeTab]);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const updateFile = (key, value) => {
    setFiles((prev) => ({ ...prev, [key]: value }));
  };

  const logStyles = {
    error: 'text-red-400',
    warn: 'text-amber-400',
    info: 'text-sky-400',
    log: 'text-foreground',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={run}
          className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition"
        >
          <Play className="w-3.5 h-3.5" /> Run
        </button>
        <button
          onClick={reset}
          className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:border-primary/30 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
        <button
          onClick={copy}
          className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:border-primary/30 transition"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : `Copy ${activeTab.toUpperCase()}`}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Editor */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1 border-b border-border">
            {FILES.map(({ key, label, ext, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-1.5 text-xs font-medium px-3 py-2 border-b-2 -mb-px transition ${
                  activeTab === key
                    ? 'border-primary text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
                title={ext}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
          <textarea
            value={files[activeTab]}
            onChange={(e) => updateFile(activeTab, e.target.value)}
            spellCheck={false}
            className="w-full h-72 lg:h-96 rounded-xl border border-border bg-background p-4 font-mono text-xs leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
            placeholder={`Write your ${activeTab.toUpperCase()} here...`}
          />
        </div>

        {/* Preview + Console */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Preview
            </label>
            <iframe
              srcDoc={srcDoc}
              title="preview"
              sandbox="allow-scripts"
              className="w-full h-44 lg:h-56 rounded-xl border border-border bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <Terminal className="w-3.5 h-3.5" /> Console
              </label>
              <button
                onClick={() => setLogs([])}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            </div>
            <div className="w-full h-24 lg:h-32 rounded-xl border border-border bg-background p-3 font-mono text-xs overflow-y-auto">
              {logs.length === 0 ? (
                <div className="text-muted-foreground/60">No output yet. Run your code to see logs here.</div>
              ) : (
                logs.map((entry) => (
                  <div key={entry.id} className={`whitespace-pre-wrap break-words ${logStyles[entry.type] || logStyles.log}`}>
                    <span className="text-muted-foreground/50">{'>'} </span>
                    {entry.text}
                  </div>
                ))
              )}
              <div ref={consoleEndRef} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}