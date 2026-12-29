import { useState, useRef } from 'react';
import { Play, RotateCcw, Download, Upload, Clock, Wifi } from 'lucide-react';

interface Result {
  download: number;
  upload: number;
  latency: number;
  jitter: number;
  timestamp: number;
}

async function measureLatency(): Promise<{ latency: number; jitter: number }> {
  const pings: number[] = [];
  for (let i = 0; i < 5; i++) {
    const t0 = performance.now();
    await fetch(`https://www.google.com/generate_204?_=${Date.now()}`, { mode: 'no-cors', cache: 'no-store' });
    pings.push(performance.now() - t0);
  }
  const avg = pings.reduce((a, b) => a + b, 0) / pings.length;
  const jitter = pings.length > 1
    ? pings.slice(1).reduce((sum, p, i) => sum + Math.abs(p - pings[i]), 0) / (pings.length - 1)
    : 0;
  return { latency: Math.round(avg), jitter: Math.round(jitter) };
}

async function measureDownload(onProgress: (mbps: number) => void): Promise<number> {
  const urls = [
    'https://upload.wikimedia.org/wikipedia/commons/3/3f/Fronalpstock_big.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/b/b6/Image_created_with_a_mobile_phone.png',
  ];
  let totalBytes = 0;
  const t0 = performance.now();
  for (const url of urls) {
    try {
      const res = await fetch(url + `?_=${Date.now()}`, { cache: 'no-store' });
      const reader = res.body?.getReader();
      if (!reader) continue;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        const elapsed = (performance.now() - t0) / 1000;
        if (elapsed > 0) onProgress(Number(((totalBytes * 8) / elapsed / 1e6).toFixed(2)));
      }
    } catch {
      // skip failed fetch
    }
  }
  const elapsed = (performance.now() - t0) / 1000;
  return elapsed > 0 ? Number(((totalBytes * 8) / elapsed / 1e6).toFixed(2)) : 0;
}

async function measureUpload(onProgress: (mbps: number) => void): Promise<number> {
  // Simulate upload speed estimation based on download (true upload requires a server endpoint)
  // We'll do a rough estimate by POSTing data to a public endpoint
  const size = 64 * 1024; // 64KB
  const data = new Uint8Array(size);
  for (let i = 0; i < size; i += 65536) {
    crypto.getRandomValues(new Uint8Array(data.buffer, i, Math.min(65536, size - i)));
  }
  const blob = new Blob([data]);
  const t0 = performance.now();
  try {
    await fetch('https://httpbin.org/post', {
      method: 'POST',
      body: blob,
      mode: 'no-cors',
    });
  } catch {
    // no-cors won't give response but the request still sends data
  }
  const elapsed = (performance.now() - t0) / 1000;
  const mbps = elapsed > 0 ? Number(((size * 8) / elapsed / 1e6).toFixed(2)) : 0;
  onProgress(mbps);
  return mbps;
}

function SpeedGauge({ value, max, label, icon }: { value: number; max: number; label: string; icon: React.ReactNode }) {
  const pct = Math.min(value / max, 1);
  const color = pct < 0.3 ? 'text-red-400' : pct < 0.6 ? 'text-yellow-400' : 'text-emerald-400';
  const barColor = pct < 0.3 ? 'bg-red-500' : pct < 0.6 ? 'bg-yellow-500' : 'bg-emerald-500';
  return (
    <div className="flex-1 rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
      <div className="flex items-center gap-2 text-gray-400 text-xs">
        {icon}
        <span>{label}</span>
      </div>
      <div className={`text-3xl font-bold font-mono ${color}`}>{value > 0 ? value : '—'}</div>
      <div className="text-xs text-gray-500">Mbps</div>
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full ${barColor} rounded-full transition-all duration-500`} style={{ width: `${pct * 100}%` }} />
      </div>
    </div>
  );
}

export default function InternetTest() {
  const [phase, setPhase] = useState<'idle' | 'latency' | 'download' | 'upload' | 'done'>('idle');
  const [download, setDownload] = useState(0);
  const [upload, setUpload] = useState(0);
  const [latency, setLatency] = useState(0);
  const [jitter, setJitter] = useState(0);
  const [history, setHistory] = useState<Result[]>([]);
  const running = useRef(false);

  const run = async () => {
    if (running.current) return;
    running.current = true;
    setDownload(0); setUpload(0); setLatency(0); setJitter(0);

    setPhase('latency');
    const ping = await measureLatency();
    setLatency(ping.latency);
    setJitter(ping.jitter);

    setPhase('download');
    const dl = await measureDownload(setDownload);
    setDownload(dl);

    setPhase('upload');
    const ul = await measureUpload(setUpload);
    setUpload(ul);

    setPhase('done');
    running.current = false;
    const result: Result = { download: dl, upload: ul, latency: ping.latency, jitter: ping.jitter, timestamp: Date.now() };
    setHistory(prev => [result, ...prev].slice(0, 10));
  };

  const reset = () => {
    setPhase('idle');
    setDownload(0); setUpload(0); setLatency(0); setJitter(0);
  };

  return (
    <div className="max-w-xl mx-auto space-y-5">
      {/* Status */}
      <div className="rounded-2xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-white/10 p-6 text-center space-y-4">
        <Wifi className="w-10 h-10 mx-auto text-cyan-400" />
        <p className="text-sm text-gray-400">
          {phase === 'idle' && 'Press Start to measure your connection speed'}
          {phase === 'latency' && 'Measuring latency…'}
          {phase === 'download' && 'Testing download speed…'}
          {phase === 'upload' && 'Testing upload speed…'}
          {phase === 'done' && 'Test complete!'}
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={run}
            disabled={phase !== 'idle' && phase !== 'done'}
            className="px-5 py-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 text-sm font-medium hover:bg-cyan-500/30 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Play className="w-4 h-4" /> {phase === 'done' ? 'Run Again' : 'Start Test'}
          </button>
          {phase === 'done' && (
            <button onClick={reset} className="px-4 py-2.5 rounded-xl bg-white/5 text-gray-400 text-sm hover:bg-white/10 transition flex items-center gap-2">
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Gauges */}
      <div className="flex gap-3">
        <SpeedGauge value={download} max={200} label="Download" icon={<Download className="w-3.5 h-3.5" />} />
        <SpeedGauge value={upload} max={100} label="Upload" icon={<Upload className="w-3.5 h-3.5" />} />
      </div>

      {/* Latency */}
      <div className="flex gap-3">
        <div className="flex-1 rounded-xl border border-white/10 bg-white/5 p-4 flex items-center gap-3">
          <Clock className="w-4 h-4 text-gray-400" />
          <div>
            <div className="text-xs text-gray-500">Latency</div>
            <div className="text-lg font-bold font-mono text-gray-200">{latency > 0 ? `${latency} ms` : '—'}</div>
          </div>
        </div>
        <div className="flex-1 rounded-xl border border-white/10 bg-white/5 p-4 flex items-center gap-3">
          <Clock className="w-4 h-4 text-gray-400" />
          <div>
            <div className="text-xs text-gray-500">Jitter</div>
            <div className="text-lg font-bold font-mono text-gray-200">{jitter > 0 ? `${jitter} ms` : '—'}</div>
          </div>
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="rounded-xl border border-white/10 overflow-hidden">
          <div className="px-4 py-2.5 bg-white/5 border-b border-white/5 text-sm font-medium text-gray-300">History</div>
          <div className="divide-y divide-white/5">
            {history.map((r, i) => (
              <div key={r.timestamp} className="px-4 py-2 flex items-center text-xs text-gray-400 gap-4">
                <span className="text-gray-500 w-6">{i + 1}.</span>
                <span className="flex-1">↓ {r.download} Mbps</span>
                <span className="flex-1">↑ {r.upload} Mbps</span>
                <span className="flex-1">{r.latency} ms ping</span>
                <span className="text-gray-600">{new Date(r.timestamp).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
