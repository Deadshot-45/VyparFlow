import type { Metadata } from "next";
import { ThemeProvider } from "@/lib/theme-context";
import { ToastProvider } from "@/lib/toast-context";
import { QueryProvider } from "@/lib/query-provider";
import "./globals.css";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "VyparFlow — Multi-Tenant Franchise POS & HR Platform",
    template: "%s | VyparFlow",
  },
  description:
    "VyparFlow is a multi-tenant Point of Sale (POS) and HR management platform for multi-branch franchises, combining offline-first checkout, inventory transfers, shift scheduling, and payroll.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: APP_URL,
    siteName: "VyparFlow",
    title: "VyparFlow — Multi-Tenant Franchise POS & HR Platform",
    description:
      "Run every franchise branch’s sales, inventory, and staff from one unified multi-tenant platform.",
  },
  twitter: {
    card: "summary_large_image",
    title: "VyparFlow — Multi-Tenant Franchise POS & HR Platform",
    description:
      "Multi-tenant Point of Sale and built-in HR for multi-branch franchises.",
  },
};

const themeInitScript = `
(function() {
  try {
    var mode = localStorage.getItem('vyaparflow-theme') || 'system';
    var isDark = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen">
        <QueryProvider>
          <ThemeProvider>
            <ToastProvider>{children}</ToastProvider>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
