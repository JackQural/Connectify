import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, JetBrains_Mono, Noto_Serif } from "next/font/google";
import { AppShell } from "@/components/app-shell";
import { UserSidebarSlot } from "@/components/user-badge";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const notoSerif = Noto_Serif({
  variable: "--font-noto-serif",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Connectify — Signal Atelier",
  description: "Discover, validate, and solve real-world problems together.",
};

const themeScript = `(function(){try{var t=localStorage.getItem('cx-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${notoSerif.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        <AppShell
          userSlot={
            <Suspense fallback={<div className="shimmer-skeleton h-12 rounded-md border border-hairline" />}>
              <UserSidebarSlot />
            </Suspense>
          }
        >
          {children}
        </AppShell>
      </body>
    </html>
  );
}
