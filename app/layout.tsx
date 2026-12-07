import type { Metadata } from "next";
import { Noto_Sans_TC } from "next/font/google";
import "./globals.css";

const notoSansTC = Noto_Sans_TC({
  variable: "--font-noto-sans-tc",
  subsets: ["latin"],
  display: "swap",
});

const favicon = `${process.env.AROMA_PAGES_BASE_PATH ?? ""}/favicon.svg`;

export const metadata: Metadata = {
  title: "個人芳香照護紀錄 V1",
  description: "芳療師與個案共同使用的個人芳香照護紀錄 Prototype。",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: favicon,
    shortcut: favicon,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body className={notoSansTC.variable}>{children}</body>
    </html>
  );
}
