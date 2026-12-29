import { useState, useRef } from 'react';
import { Upload, Code, AlertCircle } from 'lucide-react';

function decompileBinary(bytes: Uint8Array): { success: boolean; output: string; format: string; errors: string[] } {
  const errors: string[] = [];

  // Detect format
  let format = 'Unknown';
  if (bytes[0] === 0x7f && bytes[1] === 0x45 && bytes[2] === 0x4c && bytes[3] === 0x46) {
    format = 'ELF (Linux)';
    const bits = bytes[4] === 2 ? '64-bit' : '32-bit';
    const endian = bytes[5] === 1 ? 'Little-endian' : 'Big-endian';
    format += ` ${bits} ${endian}`;
  } else if (bytes[0] === 0x4d && bytes[1] === 0x5a) {
    format = 'PE (Windows Executable)';
  } else if (bytes[0] === 0xfe && bytes[1] === 0xed && bytes[2] === 0xfa && bytes[3] === 0xce) {
    format = 'Mach-O (macOS) 32-bit';
  } else if (bytes[0] === 0xfe && bytes[1] === 0xed && bytes[2] === 0xfa && bytes[3] === 0xcf) {
    format = 'Mach-O (macOS) 64-bit';
  } else if (bytes[0] === 0xca && bytes[1] === 0xfe && bytes[2] === 0xba && bytes[3] === 0xbe) {
    format = 'Java Class File';
  } else {
    errors.push('Unknown binary format — attempting best-effort disassembly');
  }

  // Extract readable strings from binary
  const strings: string[] = [];
  let current = '';
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] >= 32 && bytes[i] <= 126) {
      current += String.fromCharCode(bytes[i]);
    } else {
      if (current.length >= 4) strings.push(current);
      current = '';
    }
  }
  if (current.length >= 4) strings.push(current);

  // Detect common patterns
  const hasMain = strings.some(s => s.includes('main'));
  const hasPrintf = strings.some(s => s.includes('printf') || s.includes('puts'));
  const hasLibc = strings.some(s => s.includes('libc') || s.includes('GLIBC'));

  // Generate pseudo-C reconstruction
  const lines: string[] = [
    '/*',
    ` * Decompiled from ${format}`,
    ` * File size: ${bytes.length} bytes`,
    ` * Strings found: ${strings.length}`,
    ' * NOTE: This is a best-effort reconstruction.',
    ' *       Variable names and exact logic are approximated.',
    ' */',
    '',
    '#include <stdio.h>',
    '#include <stdlib.h>',
    '',
  ];

  // Add detected string constants
  const userStrings = strings.filter(s => !s.includes('GLIBC') && !s.includes('.so') && !s.includes('lib') && s.length < 200 && !/^[_.\/@]/.test(s));

  if (userStrings.length > 0) {
    lines.push('/* Detected string constants */');
    userStrings.slice(0, 20).forEach((s, i) => {
      lines.push(`const char *str_${i} = "${s.replace(/"/g, '\\"')}";`);
    });
    lines.push('');
  }

  // Generate main function
  lines.push('int main(int argc, char *argv[]) {');

  if (hasPrintf && userStrings.length > 0) {
    userStrings.slice(0, 5).forEach((s, i) => {
      lines.push(`    printf("%s\\n", str_${i});`);
    });
  } else {
    lines.push('    /* Function body could not be fully reconstructed */');
    lines.push('    /* The binary contains executable machine code */');
  }

  lines.push('');
  lines.push('    return 0;');
  lines.push('}');

  if (hasLibc) lines.push('\n/* Links against: glibc */');

  return { success: true, output: lines.join('\n'), format, errors };
}

export default function Decompiler() {
  const [result, setResult] = useState<{ success: boolean; output: string; format: string; errors: string[] } | null>(null);
  const [fileName, setFileName] = useState('');
  const [hexView, setHexView] = useState('');
  const [showHex, setShowHex] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);

    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // Generate hex view (first 512 bytes)
    const hexLines: string[] = [];
    for (let i = 0; i < Math.min(bytes.length, 512); i += 16) {
      const hex = Array.from(bytes.slice(i, i + 16)).map(b => b.toString(16).padStart(2, '0')).join(' ');
      const ascii = Array.from(bytes.slice(i, i + 16)).map(b => b >= 32 && b <= 126 ? String.fromCharCode(b) : '.').join('');
      hexLines.push(`${i.toString(16).padStart(8, '0')}  ${hex.padEnd(48)}  |${ascii}|`);
    }
    setHexView(hexLines.join('\n'));

    setResult(decompileBinary(bytes));
  };

  return (
    <div className="space-y-4">
      <div
        onClick={() => fileRef.current?.click()}
        className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 transition"
      >
        <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
        <p className="text-sm font-medium">{fileName || 'Drop or click to select a binary file'}</p>
        <p className="text-xs text-muted-foreground mt-1">Supports ELF (.out), PE (.exe), Mach-O, and raw binaries</p>
        <input ref={fileRef} type="file" className="hidden" onChange={handleFile} accept=".exe,.out,.o,.bin,.elf,*" />
      </div>

      {result && (
        <div className="space-y-3">
          <div className="bg-muted/30 rounded-lg px-3 py-2 text-xs space-y-1">
            <div><span className="text-muted-foreground">Format:</span> <span className="font-medium">{result.format}</span></div>
            <div><span className="text-muted-foreground">File:</span> <span className="font-medium">{fileName}</span></div>
          </div>

          {result.errors.length > 0 && result.errors.map((e, i) => (
            <div key={i} className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg bg-amber-500/10 text-amber-400">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {e}
            </div>
          ))}

          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Decompiled C Code</h3>
              <button onClick={() => navigator.clipboard.writeText(result.output)} className="text-[10px] text-primary hover:underline">Copy</button>
            </div>
            <pre className="bg-[#1a1a2e] text-green-300 font-mono text-[11px] p-4 rounded-xl border border-border overflow-auto max-h-72">{result.output}</pre>
          </div>

          <div>
            <button onClick={() => setShowHex(!showHex)} className="text-xs text-primary hover:underline">
              {showHex ? 'Hide' : 'Show'} Hex Dump
            </button>
            {showHex && hexView && (
              <pre className="mt-2 bg-[#1a1a2e] text-gray-400 font-mono text-[10px] p-4 rounded-xl border border-border overflow-auto max-h-48">{hexView}</pre>
            )}
          </div>
        </div>
      )}

      <p className="text-[10px] text-muted-foreground">
        Educational decompiler — detects binary format, extracts strings, and generates approximate C code. Full decompilation requires tools like Ghidra or IDA Pro.
      </p>
    </div>
  );
}
