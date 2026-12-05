import type { Metadata } from "next";
import { APP_CONFIG } from "@/constants";
import "./globals.css";

export const metadata: Metadata = {
  title: `${APP_CONFIG.name} | ${APP_CONFIG.thaiSubtitle}`,
  description: APP_CONFIG.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className="dark">
      <body className="min-h-dvh bg-slate-950 text-slate-100 antialiased overflow-x-hidden selection:bg-emerald-500/30 selection:text-emerald-200">
        {children}
      </body>
    </html>
  );
}
