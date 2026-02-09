import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Git Controller',
  description: 'A polished Git UX for VS Code',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
