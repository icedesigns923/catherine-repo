import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Brand images (favicon, apple icon, social banner) are generated at runtime
// from the existing logo so no new binary assets need to be committed.
let logoDataUri: string | null = null;

function getLogoDataUri(): string {
  if (!logoDataUri) {
    const logo = readFileSync(join(process.cwd(), 'public/images/ice-logo.png'));
    logoDataUri = `data:image/png;base64,${logo.toString('base64')}`;
  }
  return logoDataUri;
}

export function BrandIcon({ size }: { size: number }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#ffffff',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={getLogoDataUri()} alt="ICE Digital Services" width={size} height={size} />
    </div>
  );
}

export function BrandBanner() {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        background: '#042F5E',
        padding: '60px',
        gap: '44px',
      }}
    >
      <div
        style={{
          display: 'flex',
          background: '#ffffff',
          borderRadius: '32px',
          padding: '24px',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={getLogoDataUri()} alt="ICE Digital Services" width={320} height={320} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{ fontSize: '60px', fontWeight: 700, color: '#ffffff', lineHeight: 1.1 }}>
          ICE Digital Services
        </div>
        <div style={{ fontSize: '32px', maxWidth: '560px', color: '#BFDBFE', lineHeight: 1.35 }}>
          Customised digital systems for growing SMEs in Nigeria
        </div>
        <div style={{ fontSize: '28px', fontWeight: 600, color: '#7DD3FC', letterSpacing: '4px' }}>
          SYSTEMS | SUPPORT | GROWTH
        </div>
      </div>
    </div>
  );
}
