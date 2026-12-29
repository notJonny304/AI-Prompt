import { useState, useMemo } from 'react';
import { Copy, Check, Network } from 'lucide-react';

function ipToLong(ip: string): number { return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet), 0) >>> 0; }
function longToIp(n: number): string { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); }

export default function SubnetCalculator() {
  const [ip, setIp] = useState('192.168.1.0');
  const [cidr, setCidr] = useState(24);
  const [copied, setCopied] = useState('');

  const result = useMemo(() => {
    const parts = ip.split('.');
    if (parts.length !== 4 || parts.some(p => { const n = parseInt(p); return isNaN(n) || n < 0 || n > 255; })) return null;
    if (cidr < 0 || cidr > 32) return null;

    const mask = cidr === 0 ? 0 : (~0 << (32 - cidr)) >>> 0;
    const ipNum = ipToLong(ip);
    const network = (ipNum & mask) >>> 0;
    const broadcast = (network | ~mask) >>> 0;
    const firstHost = cidr >= 31 ? network : (network + 1) >>> 0;
    const lastHost = cidr >= 31 ? broadcast : (broadcast - 1) >>> 0;
    const totalHosts = cidr >= 31 ? (cidr === 32 ? 1 : 2) : Math.pow(2, 32 - cidr) - 2;
    const wildcard = (~mask) >>> 0;
    const ipClass = parts[0] ? (parseInt(parts[0]) < 128 ? 'A' : parseInt(parts[0]) < 192 ? 'B' : parseInt(parts[0]) < 224 ? 'C' : parseInt(parts[0]) < 240 ? 'D' : 'E') : '?';
    const isPrivate = (ipNum >= ipToLong('10.0.0.0') && ipNum <= ipToLong('10.255.255.255')) || (ipNum >= ipToLong('172.16.0.0') && ipNum <= ipToLong('172.31.255.255')) || (ipNum >= ipToLong('192.168.0.0') && ipNum <= ipToLong('192.168.255.255'));

    return {
      network: longToIp(network), broadcast: longToIp(broadcast), mask: longToIp(mask),
      wildcard: longToIp(wildcard), firstHost: longToIp(firstHost), lastHost: longToIp(lastHost),
      totalHosts, ipClass, isPrivate,
      binaryMask: mask.toString(2).padStart(32, '0').replace(/(.{8})/g, '$1.').slice(0, -1),
    };
  }, [ip, cidr]);

  const copy = (val: string, key: string) => { navigator.clipboard.writeText(val); setCopied(key); setTimeout(() => setCopied(''), 1500); };

  const rows = result ? [
    ['Network', result.network + '/' + cidr],
    ['Subnet Mask', result.mask],
    ['Wildcard', result.wildcard],
    ['Broadcast', result.broadcast],
    ['First Host', result.firstHost],
    ['Last Host', result.lastHost],
    ['Total Hosts', result.totalHosts.toLocaleString()],
    ['Class', result.ipClass],
    ['Type', result.isPrivate ? 'Private' : 'Public'],
    ['Binary Mask', result.binaryMask],
  ] : [];

  return (
    <div className="space-y-5">
      <div className="flex gap-2 items-end">
        <div className="flex-1">
          <label className="text-xs text-muted-foreground block mb-1">IP Address</label>
          <input value={ip} onChange={e => setIp(e.target.value)} placeholder="192.168.1.0" className="tool-input font-mono" />
        </div>
        <div className="w-20">
          <label className="text-xs text-muted-foreground block mb-1">/ CIDR</label>
          <input type="number" min={0} max={32} value={cidr} onChange={e => setCidr(Math.max(0, Math.min(32, +e.target.value || 0)))} className="tool-input font-mono text-center" />
        </div>
      </div>

      {/* CIDR slider */}
      <div>
        <div className="flex justify-between text-xs mb-1">
          <span className="text-muted-foreground">CIDR: /{cidr}</span>
          <span className="text-muted-foreground font-mono">{result ? result.totalHosts.toLocaleString() + ' hosts' : ''}</span>
        </div>
        <input type="range" min={0} max={32} value={cidr} onChange={e => setCidr(+e.target.value)} className="w-full accent-primary" />
      </div>

      {/* Quick CIDRs */}
      <div className="flex flex-wrap gap-1.5">
        {[8, 16, 20, 22, 24, 26, 28, 30, 32].map(c => (
          <button key={c} onClick={() => setCidr(c)} className={`px-2 py-1 rounded text-[11px] font-mono border transition ${cidr === c ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>/{c}</button>
        ))}
      </div>

      {result && (
        <div className="space-y-1.5">
          {rows.map(([label, val]) => (
            <div key={label} className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-muted/30 border border-border/50 group">
              <span className="text-[11px] text-muted-foreground font-medium shrink-0">{label}</span>
              <code className="text-xs font-mono truncate flex-1 text-right">{val}</code>
              <button onClick={() => copy(String(val), label)} className="opacity-0 group-hover:opacity-100 shrink-0">
                {copied === label ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3 text-muted-foreground hover:text-foreground" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
