import { useState, useCallback } from 'react';
import { Copy, Check, Lock, Unlock, RefreshCw } from 'lucide-react';

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt as any, iterations: 100000, hash: 'SHA-256' }, keyMaterial, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

async function encryptText(text: string, password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const enc = new TextEncoder();
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text));
  const combined = new Uint8Array(salt.length + iv.length + new Uint8Array(encrypted).length);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(encrypted), salt.length + iv.length);
  return btoa(String.fromCharCode(...combined));
}

async function decryptText(ciphertext: string, password: string): Promise<string> {
  const data = Uint8Array.from(atob(ciphertext), c => c.charCodeAt(0));
  const salt = data.slice(0, 16);
  const iv = data.slice(16, 28);
  const encrypted = data.slice(28);
  const key = await deriveKey(password, salt);
  const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, encrypted);
  return new TextDecoder().decode(decrypted);
}

export default function EncryptionTool() {
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [text, setText] = useState('');
  const [password, setPassword] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const process = useCallback(async () => {
    if (!text.trim() || !password) return;
    setLoading(true); setError(''); setOutput('');
    try {
      const result = mode === 'encrypt' ? await encryptText(text, password) : await decryptText(text, password);
      setOutput(result);
    } catch (e: any) {
      setError(mode === 'decrypt' ? 'Decryption failed — wrong password or corrupted data.' : e.message);
    }
    setLoading(false);
  }, [text, password, mode]);

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button onClick={() => { setMode('encrypt'); setOutput(''); setError(''); }} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition flex items-center justify-center gap-1.5 ${mode === 'encrypt' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>
          <Lock className="w-3.5 h-3.5" /> Encrypt
        </button>
        <button onClick={() => { setMode('decrypt'); setOutput(''); setError(''); }} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition flex items-center justify-center gap-1.5 ${mode === 'decrypt' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>
          <Unlock className="w-3.5 h-3.5" /> Decrypt
        </button>
      </div>

      <div>
        <label className="text-xs text-muted-foreground mb-1 block">{mode === 'encrypt' ? 'Plain Text' : 'Encrypted Text'}</label>
        <textarea value={text} onChange={e => setText(e.target.value)} placeholder={mode === 'encrypt' ? 'Enter text to encrypt…' : 'Paste encrypted text…'} className="tool-input font-mono text-xs min-h-[100px] resize-y" />
      </div>

      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Password</label>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && process()} placeholder="Enter password…" className="tool-input pr-16" />
            <button onClick={() => setShowPw(!showPw)} className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground hover:text-foreground px-1.5 py-0.5 rounded border border-border">{showPw ? 'Hide' : 'Show'}</button>
          </div>
          <button onClick={process} disabled={loading || !text.trim() || !password} className="tool-btn flex items-center gap-1.5 disabled:opacity-50">
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : mode === 'encrypt' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            {mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}
          </button>
        </div>
      </div>

      {error && <p className="text-xs text-destructive bg-destructive/10 rounded-lg px-3 py-2 border border-destructive/20">{error}</p>}

      {output && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs text-muted-foreground">{mode === 'encrypt' ? 'Encrypted Output' : 'Decrypted Text'}</label>
            <button onClick={copy} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
              {copied ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3" />} Copy
            </button>
          </div>
          <pre className="tool-input font-mono text-xs whitespace-pre-wrap break-all max-h-40 overflow-y-auto">{output}</pre>
        </div>
      )}

      <p className="text-[11px] text-muted-foreground">AES-256-GCM encryption with PBKDF2 key derivation (100k iterations). Everything runs locally in your browser.</p>
    </div>
  );
}
