import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Contractor Invoice Tool | Simple Invoicing for Contractors',
  description: 'Free online invoice generator for contractors. Create professional invoices, track payments, manage clients. Simple invoicing software built for construction and service businesses.',
  keywords: 'contractor invoice, invoice generator, free invoicing, contractor software, invoice tool, payment tracking',
  openGraph: {
    title: 'Contractor Invoice Tool',
    description: 'Simple invoicing for contractors - Create, track, and get paid faster',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#2563eb" />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
