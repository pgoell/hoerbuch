import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { redirect } from "next/navigation";
import { cn } from "@/lib/utils";
import { library, listener } from "@/library";
import { MiniPlayer, PlayerProvider } from "@/player";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hörbücher",
  appleWebApp: { capable: true, title: "Hörbücher", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon.svg", apple: "/icon-192.png" },
};

export const viewport: Viewport = { themeColor: "#121212", viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const email = await listener();
  if (!email) redirect("/oauth2/sign_in");
  return (
    <html lang="de" className={cn("dark font-sans antialiased", inter.variable)}>
      <body className="min-h-dvh overscroll-y-none bg-background text-foreground">
        <PlayerProvider initial={library(email)}>
          {children}
          <MiniPlayer />
        </PlayerProvider>
      </body>
    </html>
  );
}
