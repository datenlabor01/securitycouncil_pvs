import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Council Record | Security Council PV Explorer',
  description: 'Search English UN Security Council meeting paragraphs with precise keywords, document filters and context.',
};

export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
