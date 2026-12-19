import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const gavency = localFont({
  src: "./fonts/GavencyFree-Regular.otf",
  variable: "--font-gavency",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tic Tac Toe",
};

export const viewport: Viewport = {
  themeColor: "#050507",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={gavency.variable}>
      <body>{children}</body>
    </html>
  );
}
