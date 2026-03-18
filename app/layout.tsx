import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk"
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains"
});

export const metadata: Metadata = {
  title: "IMAX Size Visualizer",
  description: "Compare IMAX screen sizes with interactive SVG overlays."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh">
      <body className={`${spaceGrotesk.variable} ${jetBrainsMono.variable} font-[var(--font-space-grotesk)]`}> 
        {children}
      </body>
    </html>
  );
}
