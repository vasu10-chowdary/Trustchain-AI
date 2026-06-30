import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ToastProvider } from '@/components/ui/toast';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'TrustChain AI — Secure Multi-Agent Research Pipeline',
  description:
    'Enterprise-grade secure multi-agent AI research platform with cryptographic delegation using ArmorIQ SDK. Zero-trust AI collaboration with complete auditability.',
  keywords: ['AI agents', 'ArmorIQ', 'secure delegation', 'cryptographic authorization', 'multi-agent AI'],
  openGraph: {
    title: 'TrustChain AI',
    description: 'Secure Multi-Agent Research Pipeline with Cryptographic Delegation',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className={`${inter.variable} font-sans antialiased bg-[#030712] text-white`}>
        <ToastProvider />
        {children}
      </body>
    </html>
  );
}
