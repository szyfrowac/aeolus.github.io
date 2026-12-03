import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { RevealObserver } from "@/components/site/lab";

// Archivo: a grotesque cut for technical documents, with a width axis for
// the expanded sheet titles. Plex Sans for reading, Plex Mono for measurements.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

// Source Serif 4: the reading face for Learn chapters and blog posts (optical sizes).
const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false, // used only on Learn chapters and blog posts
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
    images: [{ url: "/og.jpg", width: 1200, height: 630 }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f4f6" },
    { media: "(prefers-color-scheme: dark)", color: "#13161b" },
  ],
};

// Runs before first paint: a saved choice wins, otherwise follow the device.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}var c=document.documentElement.classList;c.toggle("light",t==="light");c.toggle("dark",t==="dark")}catch(e){}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`dark ${archivo.variable} ${plex.variable} ${plexMono.variable} ${sourceSerif.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen font-body text-fog antialiased">
        <div aria-hidden className="lab-env" />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-gate focus:px-4 focus:py-2 focus:text-night"
        >
          Skip to content
        </a>
        <SiteHeader />
        <div id="main">{children}</div>
        <SiteFooter />
        <RevealObserver />
      </body>
    </html>
  );
}
