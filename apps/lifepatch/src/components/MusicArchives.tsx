import { useState } from 'react';
import { Play, ExternalLink, Music } from 'lucide-react';

const ARCHIVES = [
  { id: 1, title: 'BTS - Butter', driveId: '10RGnKOvlc92CK4WpGvxZQcMlw1fcpMFr' },
  { id: 2, title: 'BTS - Dynamite', driveId: '1r_EPA-XauNh8v7CJg3g0C4kBDKw3Rg6a' },
  { id: 3, title: 'John Michael Howell, Zac ZVC Lawson, JVKE - Infinity Beyond', driveId: '1WJODWXMmCEilUQlxFRfrCeFDz8vkwMr8' },
  { id: 4, title: 'John Michael Howell - Queen & Poet', driveId: '1knXRN5OppHItGD-o9MHNbRVJScgSUNdg' },
  { id: 5, title: 'JVKE - Golden Hour', driveId: '1ds8LS1MoRP3vy2VTyn8Cx7UGBL7UURJl' },
  { id: 6, title: 'John Michael Howell - 10,000 Foes', driveId: '1yFTub5NJMY-xqbDGGHVAuS9ikaOcm5ki' },
  { id: 7, title: 'Dominic Fike - Babydoll (Best Part)', driveId: '1A9-FOwsCt_TKq0XL0Ga2PomDCzjpXwC7' },
  { id: 8, title: 'DJ Asul - MATADORA', driveId: '1ouzWjyuecYhFfRUu41fLapCyoXa7TXBi' },
  { id: 9, title: 'Imagine Dragons - Believer', driveId: '1AR0-AbFpLjKtvGjpwlVtImsoMudPT-tt' },
  { id: 10, title: 'MONTAGEM RUGADA', driveId: '1gKtEUB0gddksjb_g5WSqlINKfQWSbK90' },
  { id: 11, title: 'MONTAGEM XONADA', driveId: '1Voo2P9DP-Ndmwppjer-mhbdCugh4D4fc' },
  { id: 12, title: 'MONTAGEM PEGADORA', driveId: '1hIDdn4Hwy6npMuji8m2y1x_S_HNx16kv' },
  { id: 13, title: 'TWISTED - BUSSIN\'', driveId: '1ct5PlVC7p51Hm2ROjbmxLt7iPcMAJ75q' },
  { id: 14, title: 'Maroon 5 - Payphone (Clean)', driveId: '1dfWtN8nPjEFwKEfaVoA457ERdou2WfDH' },
  { id: 15, title: 'NO BATIDAO - ZXKAI', driveId: '19Ew1YsKgUG4Chn47J6pdviEDI87Bu0u3' },
  { id: 16, title: 'Sub_Clair - Brazillian Phok Instrumental', driveId: '1oO5YzMW6mmPW2-Vc73fvAsyDDBgIGoX0' },
  { id: 17, title: 'BTS - Hooligan', driveId: '1tUo2YAs8mOBdLIwohU1eBDlR0ycRcYG0' },
];

export default function MusicArchives() {
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Browse and listen to music archives from the LifePatch collection.</p>

      <div className="grid gap-3">
        {ARCHIVES.map((a) => {
          const viewUrl = `https://drive.google.com/file/d/${a.driveId}/view`;
          const previewUrl = `https://drive.google.com/file/d/${a.driveId}/preview`;
          const isPlaying = playing === a.driveId;

          return (
            <div key={a.id} className="border border-border rounded-xl bg-card overflow-hidden">
              <div className="flex items-center gap-3 p-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Music className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold">{a.title}</h3>
                  <p className="text-[11px] text-muted-foreground truncate">Google Drive audio file</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setPlaying(isPlaying ? null : a.driveId)}
                    className={`p-2 rounded-lg text-xs font-medium transition ${isPlaying ? 'bg-primary text-primary-foreground' : 'bg-muted/50 hover:bg-muted text-foreground'}`}
                    title={isPlaying ? 'Close preview' : 'Preview'}
                  >
                    <Play className="w-4 h-4" />
                  </button>
                  <a
                    href={viewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-muted/50 hover:bg-muted text-foreground transition"
                    title="Open in Google Drive"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
              {isPlaying && (
                <div className="border-t border-border">
                  <iframe
                    src={previewUrl}
                    className="w-full h-20"
                    allow="autoplay"
                    sandbox="allow-same-origin allow-scripts allow-popups"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-muted-foreground text-center pt-2">
        Files are hosted on Google Drive. Click the external link icon to view in Drive.
      </p>
    </div>
  );
}
