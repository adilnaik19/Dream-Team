import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';

export const metadata: Metadata = {
  title: 'My Dream Team — Fantasy Cricket Optimizer',
  description:
    'Generate, validate, rank, and export legal fantasy cricket teams from a confirmed Playing XI using constraint-based optimization.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
