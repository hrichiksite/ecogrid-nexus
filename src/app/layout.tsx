import type { Metadata } from "next";
import { Navigation } from "@/components/layout/Navigation";
import BackgroundEffects from "@/components/BackgroundEffects";
import { Providers } from "@/components/providers";
import { AuthGuard } from "@/components/AuthGuard";
import "./globals.css";

export const metadata: Metadata = {
  title: "EcoGrid Nexus | Sustainable Communities",
  description: "AI workspace for climate action, sustainability predictions, and smart community management.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Providers>
          {/* Subtle warm grain or background accents for dark mode only */}
          <div className="pointer-events-none fixed inset-0 -z-10 bg-transparent dark:bg-[radial-gradient(circle_at_18%_12%,rgba(34,197,94,0.1),transparent_35%),linear-gradient(135deg,#0c0e12_0%,#111317_100%)]" />
          <BackgroundEffects />
          <div className="flex flex-col md:flex-row min-h-screen">
            <Navigation />
            <main className="flex-1 min-w-0 md:pl-72 transition-all duration-300">
              <div className="pt-24 md:pt-8 p-4 sm:p-6 lg:p-8">
                <AuthGuard>{children}</AuthGuard>
              </div>
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
