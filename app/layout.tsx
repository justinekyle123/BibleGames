import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: 'Covenant: Paths of Promise',
  description:
    'A 2.5D biblical adventure blending layered 3D environments, flat illustrated 2D characters, smooth desktop and mobile controls, immersive scripture storytelling, and procedural audio.',
  openGraph: {
    title: 'Covenant: Paths of Promise',
    description:
      'A 2.5D biblical adventure blending layered 3D environments, flat illustrated 2D characters, smooth desktop and mobile controls, immersive scripture storytelling, and procedural audio.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Covenant: Paths of Promise',
    description:
      'A 2.5D biblical adventure blending layered 3D environments, flat illustrated 2D characters, smooth desktop and mobile controls, immersive scripture storytelling, and procedural audio.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="overflow-hidden bg-[#1a140f] font-serif text-[#f5ecd9] antialiased selection:bg-[#d4a24c]/30 selection:text-[#fff6e3]" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
