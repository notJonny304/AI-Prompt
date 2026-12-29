import { useState, useEffect } from 'react';
import type { PrivacyConfig } from './ThemeCustomizer';

const DEFAULT: PrivacyConfig = { blockIp: false, blockClipboard: false, blockDeviceInfo: false };

export function usePrivacy(): PrivacyConfig {
  const [privacy, setPrivacy] = useState<PrivacyConfig>(() => {
    try {
      const raw = localStorage.getItem('lp-privacy-config');
      return raw ? { ...DEFAULT, ...JSON.parse(raw) } : DEFAULT;
    } catch { return DEFAULT; }
  });

  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === 'lp-privacy-config') {
        try {
          setPrivacy(e.newValue ? { ...DEFAULT, ...JSON.parse(e.newValue) } : DEFAULT);
        } catch { /* ignore */ }
      }
    };
    window.addEventListener('storage', handler);

    // Also poll for same-tab changes (storage event only fires cross-tab)
    const interval = setInterval(() => {
      try {
        const raw = localStorage.getItem('lp-privacy-config');
        const next = raw ? { ...DEFAULT, ...JSON.parse(raw) } : DEFAULT;
        setPrivacy(prev => {
          if (prev.blockIp !== next.blockIp || prev.blockClipboard !== next.blockClipboard || prev.blockDeviceInfo !== next.blockDeviceInfo) return next;
          return prev;
        });
      } catch { /* ignore */ }
    }, 1000);

    return () => { window.removeEventListener('storage', handler); clearInterval(interval); };
  }, []);

  return privacy;
}

export function PrivacyBlockedNotice({ feature }: { feature: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <span className="text-3xl">🔒</span>
      </div>
      <div className="space-y-1.5 max-w-xs">
        <h3 className="text-sm font-semibold">Privacy Block Active</h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          You've blocked <span className="font-medium text-foreground">{feature}</span> in your privacy settings. To use this tool, go to <span className="font-medium text-foreground">Customize → Privacy</span> in the sidebar and turn off this restriction.
        </p>
      </div>
    </div>
  );
}
