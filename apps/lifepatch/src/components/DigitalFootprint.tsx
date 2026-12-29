import { useState } from 'react';
import { AlertTriangle, Shield, Check } from 'lucide-react';
import { usePrivacy, PrivacyBlockedNotice } from './usePrivacy';

export default function DigitalFootprint() {
  const privacy = usePrivacy();

  if (privacy.blockDeviceInfo) return <PrivacyBlockedNotice feature="device info access" />;

  const info = {
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
    languages: navigator.languages?.join(', ') || navigator.language,
    cookiesEnabled: navigator.cookieEnabled ? 'Yes' : 'No',
    doNotTrack: navigator.doNotTrack === '1' ? 'Enabled' : 'Disabled',
    screenRes: `${screen.width}×${screen.height}`,
    colorDepth: `${screen.colorDepth}-bit`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    touchPoints: navigator.maxTouchPoints,
    hardwareConcurrency: navigator.hardwareConcurrency || 'Unknown',
    deviceMemory: (navigator as any).deviceMemory ? `${(navigator as any).deviceMemory} GB` : 'Unknown',
    connection: (navigator as any).connection?.effectiveType || 'Unknown',
  };
  const entries = Object.entries(info);
  const privacyIssues = [
    navigator.doNotTrack !== '1' && 'Do Not Track is disabled',
    navigator.cookieEnabled && 'Cookies are enabled',
    !navigator.userAgent.includes('Firefox') && 'Consider a privacy-focused browser',
  ].filter(Boolean);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">See what information your browser reveals to websites you visit.</p>
      <div className="space-y-1.5">
        {entries.map(([k, v]) => (
          <div key={k} className="flex items-start gap-3 py-2 px-3 rounded-lg hover:bg-muted/30 transition">
            <span className="text-xs font-medium text-muted-foreground w-36 shrink-0 capitalize">{k.replace(/([A-Z])/g, ' $1')}</span>
            <span className="text-xs text-foreground font-mono break-all">{String(v)}</span>
          </div>
        ))}
      </div>
      {privacyIssues.length > 0 && (
        <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3 space-y-1.5">
          <p className="text-xs font-bold text-yellow-500 flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> Privacy Suggestions</p>
          {privacyIssues.map((issue, i) => (
            <p key={i} className="text-xs text-muted-foreground ml-5">• {issue}</p>
          ))}
        </div>
      )}
      <p className="text-[10px] text-muted-foreground">All data is read locally — nothing is sent to any server.</p>
    </div>
  );
}
