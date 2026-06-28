import type { Metadata, Viewport } from "next";
import "./globals.css";
import ServiceWorkerRegister from "./sw-register";

export const metadata: Metadata = {
  title: "Pokopia 통합 공략 - PWA 도감",
  description: "포코피아 도감 308마리 데이터베이스 및 육성, 서식지 완벽 공략 PWA",
};

export const viewport: Viewport = {
  themeColor: "#6353A6",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Noto+Sans+KR:wght@300;400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-slate-900 font-sans min-h-screen flex items-center justify-center">
        {/* Mobile Mockup Shell for Desktop, Adaptive on Mobile */}
        <div className="w-full max-w-md h-screen min-h-screen bg-slate-50 shadow-2xl relative overflow-hidden flex flex-col border-x border-slate-800">
          {children}
        </div>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
