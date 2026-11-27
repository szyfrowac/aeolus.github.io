import type { Metadata } from "next";
import { Chakra_Petch, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";

const chakra = Chakra_Petch({
  variable: "--font-chakra",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://aeolus-bphc.vercel.app"),
  title: {
    default: "Aeolus | Aerial Robotics Club, BITS Pilani Hyderabad",
    template: "%s | Aeolus",
  },
  description:
    "Aeolus is the aerial robotics club of BITS Pilani, Hyderabad Campus. We design, build and fly drones for competitions, research and FPV racing.",
  openGraph: {
    title: "Aeolus | Aerial Robotics Club, BITS Pilani Hyderabad",
    description: "We design, build and fly drones for competitions, research and FPV racing.",
    images: ["/D72_2524.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${chakra.variable} ${plex.variable}`}>
      <body className="min-h-screen bg-night font-body text-fog antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-gate focus:px-4 focus:py-2 focus:text-night"
        >
          Skip to content
        </a>
        <SiteHeader />
        <div id="main">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
