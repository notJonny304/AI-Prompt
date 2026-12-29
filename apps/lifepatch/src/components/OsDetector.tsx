import { useState, useEffect } from 'react';
import { Monitor, Smartphone, Tablet, Cpu, Globe, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { usePrivacy, PrivacyBlockedNotice } from './usePrivacy';

interface SysInfo {
  os: string;
  osVersion: string;
  browser: string;
  browserVersion: string;
  engine: string;
  platform: string;
  cores: number;
  memory: number | null;
  language: string;
  languages: string[];
  screenW: number;
  screenH: number;
  viewportW: number;
  viewportH: number;
  dpr: number;
  colorDepth: number;
  touchPoints: number;
  online: boolean;
  cookiesEnabled: boolean;
  doNotTrack: boolean;
  timezone: string;
  userAgent: string;
  deviceType: string;
}

function detectOS(ua: string): { os: string; version: string } {
  if (/Windows NT 10/.test(ua)) return { os: 'Windows', version: '10/11' };
  if (/Windows NT 6\.3/.test(ua)) return { os: 'Windows', version: '8.1' };
  if (/Windows NT 6\.2/.test(ua)) return { os: 'Windows', version: '8' };
  if (/Windows NT 6\.1/.test(ua)) return { os: 'Windows', version: '7' };
  if (/Windows/.test(ua)) return { os: 'Windows', version: 'Unknown' };
  if (/Mac OS X ([\d_.]+)/.test(ua)) {
    const v = ua.match(/Mac OS X ([\d_.]+)/)?.[1]?.replace(/_/g, '.') || '';
    return { os: 'macOS', version: v };
  }
  if (/CrOS/.test(ua)) return { os: 'Chrome OS', version: '' };
  if (/Android ([\d.]+)/.test(ua)) return { os: 'Android', version: ua.match(/Android ([\d.]+)/)?.[1] || '' };
  if (/iPhone OS ([\d_]+)/.test(ua)) return { os: 'iOS', version: ua.match(/iPhone OS ([\d_]+)/)?.[1]?.replace(/_/g, '.') || '' };
  if (/iPad/.test(ua)) return { os: 'iPadOS', version: ua.match(/OS ([\d_]+)/)?.[1]?.replace(/_/g, '.') || '' };
  if (/Linux/.test(ua)) return { os: 'Linux', version: '' };
  if (/FreeBSD/.test(ua)) return { os: 'FreeBSD', version: '' };
  return { os: 'Unknown', version: '' };
}

function detectBrowser(ua: string): { name: string; version: string; engine: string } {
  if (/Edg\/([\d.]+)/.test(ua)) return { name: 'Edge', version: ua.match(/Edg\/([\d.]+)/)?.[1] || '', engine: 'Blink' };
  if (/OPR\/([\d.]+)/.test(ua)) return { name: 'Opera', version: ua.match(/OPR\/([\d.]+)/)?.[1] || '', engine: 'Blink' };
  if (/Brave/.test(ua)) return { name: 'Brave', version: ua.match(/Chrome\/([\d.]+)/)?.[1] || '', engine: 'Blink' };
  if (/Chrome\/([\d.]+)/.test(ua) && !/Edg|OPR/.test(ua)) return { name: 'Chrome', version: ua.match(/Chrome\/([\d.]+)/)?.[1] || '', engine: 'Blink' };
  if (/Firefox\/([\d.]+)/.test(ua)) return { name: 'Firefox', version: ua.match(/Firefox\/([\d.]+)/)?.[1] || '', engine: 'Gecko' };
  if (/Safari\/([\d.]+)/.test(ua) && !/Chrome/.test(ua)) return { name: 'Safari', version: ua.match(/Version\/([\d.]+)/)?.[1] || '', engine: 'WebKit' };
  return { name: 'Unknown', version: '', engine: 'Unknown' };
}

function detectDeviceType(ua: string, touchPoints: number): string {
  if (/Mobi|Android.*Mobile|iPhone/.test(ua)) return 'Mobile';
  if (/iPad|Android(?!.*Mobile)|Tablet/.test(ua) || (touchPoints > 0 && window.innerWidth >= 768)) return 'Tablet';
  return 'Desktop';
}

function gatherInfo(): SysInfo {
  const ua = navigator.userAgent;
  const os = detectOS(ua);
  const browser = detectBrowser(ua);
  const tp = navigator.maxTouchPoints || 0;
  return {
    os: os.os,
    osVersion: os.version,
    browser: browser.name,
    browserVersion: browser.version,
    engine: browser.engine,
    platform: navigator.platform || 'Unknown',
    cores: navigator.hardwareConcurrency || 0,
    memory: (navigator as any).deviceMemory ?? null,
    language: navigator.language,
    languages: [...navigator.languages],
    screenW: screen.width,
    screenH: screen.height,
    viewportW: window.innerWidth,
    viewportH: window.innerHeight,
    dpr: window.devicePixelRatio || 1,
    colorDepth: screen.colorDepth,
    touchPoints: tp,
    online: navigator.onLine,
    cookiesEnabled: navigator.cookieEnabled,
    doNotTrack: navigator.doNotTrack === '1',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    userAgent: ua,
    deviceType: detectDeviceType(ua, tp),
  };
}

function DeviceIcon({ type }: { type: string }) {
  if (type === 'Mobile') return <Smartphone className="w-8 h-8" />;
  if (type === 'Tablet') return <Tablet className="w-8 h-8" />;
  return <Monitor className="w-8 h-8" />;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-white/5 transition group">
      <span className="text-xs text-gray-400 w-32 shrink-0">{label}</span>
      <span className="text-sm text-gray-200 flex-1 truncate text-right mr-2 font-mono">{value}</span>
      <button onClick={copy} className="opacity-0 group-hover:opacity-100 transition p-1 rounded hover:bg-white/10">
        {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-gray-500" />}
      </button>
    </div>
  );
}

export default function OsDetector() {
  const privacy = usePrivacy();
  const [info, setInfo] = useState<SysInfo | null>(null);
  const [showUA, setShowUA] = useState(false);
  const [allCopied, setAllCopied] = useState(false);

  useEffect(() => { if (!privacy.blockDeviceInfo) setInfo(gatherInfo()); }, [privacy.blockDeviceInfo]);

  if (privacy.blockDeviceInfo) return <PrivacyBlockedNotice feature="device info access" />;

  if (!info) return <div className="text-center py-12 text-gray-400">Detecting…</div>;

  const copyAll = () => {
    const text = Object.entries(info)
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setAllCopied(true);
    setTimeout(() => setAllCopied(false), 1500);
  };

  return (
    <div className="max-w-xl mx-auto space-y-5">
      {/* Hero card */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-white/10 p-6 flex items-center gap-5">
        <div className="p-4 rounded-xl bg-white/5 text-indigo-400">
          <DeviceIcon type={info.deviceType} />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold text-gray-100">{info.os} {info.osVersion}</h2>
          <p className="text-sm text-gray-400 mt-0.5">{info.browser} {info.browserVersion} · {info.engine}</p>
          <p className="text-xs text-gray-500 mt-1">{info.deviceType} · {info.platform}</p>
        </div>
        <button onClick={copyAll} className="px-3 py-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 text-xs hover:bg-indigo-500/30 transition flex items-center gap-1.5 shrink-0">
          {allCopied ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy All</>}
        </button>
      </div>

      {/* Hardware */}
      <Section title="Hardware" icon={<Cpu className="w-4 h-4" />}>
        <InfoRow label="CPU Cores" value={String(info.cores || 'N/A')} />
        <InfoRow label="Device Memory" value={info.memory ? `${info.memory} GB` : 'N/A'} />
        <InfoRow label="Touch Points" value={String(info.touchPoints)} />
      </Section>

      {/* Display */}
      <Section title="Display" icon={<Monitor className="w-4 h-4" />}>
        <InfoRow label="Screen" value={`${info.screenW} × ${info.screenH}`} />
        <InfoRow label="Viewport" value={`${info.viewportW} × ${info.viewportH}`} />
        <InfoRow label="Pixel Ratio" value={`${info.dpr}x`} />
        <InfoRow label="Color Depth" value={`${info.colorDepth}-bit`} />
      </Section>

      {/* Locale & Network */}
      <Section title="Locale & Network" icon={<Globe className="w-4 h-4" />}>
        <InfoRow label="Language" value={info.language} />
        <InfoRow label="All Languages" value={info.languages.join(', ')} />
        <InfoRow label="Timezone" value={info.timezone} />
        <InfoRow label="Online" value={info.online ? 'Yes' : 'No'} />
        <InfoRow label="Cookies" value={info.cookiesEnabled ? 'Enabled' : 'Disabled'} />
        <InfoRow label="Do Not Track" value={info.doNotTrack ? 'On' : 'Off'} />
      </Section>

      {/* User Agent */}
      <div className="rounded-xl border border-white/10 overflow-hidden">
        <button onClick={() => setShowUA(!showUA)} className="w-full flex items-center justify-between px-4 py-3 text-sm text-gray-300 hover:bg-white/5 transition">
          <span>User Agent String</span>
          {showUA ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showUA && (
          <div className="px-4 pb-3">
            <p className="text-xs text-gray-400 font-mono break-all leading-relaxed">{info.userAgent}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/10 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border-b border-white/5">
        <span className="text-gray-400">{icon}</span>
        <span className="text-sm font-medium text-gray-300">{title}</span>
      </div>
      <div className="divide-y divide-white/5">{children}</div>
    </div>
  );
}
