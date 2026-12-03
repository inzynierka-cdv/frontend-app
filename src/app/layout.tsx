import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import { QueryProvider } from "@/providers/query-provider";
import { brandName } from "@/brand";
import { themeColors, themeScript } from "@/components/theme/theme";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: brandName,
  description: "Sprawdź, do których naborów dotacji kwalifikuje się Twoja firma.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: themeColors.light },
    { media: "(prefers-color-scheme: dark)", color: themeColors.dark },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pl"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        <QueryProvider>
          <div className="flex min-h-dvh flex-col lg:flex-row">
            <Nav />
            <main className="flex min-w-0 flex-1 flex-col lg:py-2 lg:pr-2">
              <div className="flex-1 bg-surface lg:rounded-panel lg:border lg:border-line">
                <div className="mx-auto max-w-[1120px] px-4 pt-6 pb-16 sm:px-8 sm:pt-8 lg:px-10 lg:pt-10">
                  {children}
                </div>
              </div>
            </main>
          </div>
        </QueryProvider>
      </body>
    </html>
  );
}
