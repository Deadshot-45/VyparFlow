import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VyaparFlow — Multi-Tenant SaaS Platform',
  description: 'Multi-tenant business operations platform',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
