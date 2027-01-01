import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Instrument_Serif,
  Pinyon_Script,
  Space_Mono,
  Syne,
} from "next/font/google";
import "./globals.css";
import { SoundProvider } from "@/components/SoundProvider";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { FilmGrain } from "@/components/FilmGrain";
import { CustomCursor } from "@/components/CustomCursor";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bricolage",
  display: "swap",
});

const pinyonScript = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pinyon-script",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-syne",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://jberina.vercel.app"
  ),
  title: "James Erdee Berina | Full-Stack Developer & Designer",
  description:
    "Portfolio of James Erdee Berina, a full-stack developer, designer, and BSIT student at Mapúa University, Makati. Open to project-based work and collaborations.",
  keywords: [
    "James Erdee Berina",
    "BSIT Portfolio",
    "Mapúa University Makati",
    "Web Development",
    "Full-Stack Developer",
    "Next.js Developer",
    "UI/UX Design",
    "Antipolo City",
  ],
  authors: [{ name: "James Erdee Berina" }],
  creator: "James Erdee Berina",
  openGraph: {
    type: "website",
    locale: "en_PH",
    url: "https://jberina.vercel.app",
    title: "James Erdee Berina | Full-Stack Developer & Designer",
    description:
      "Full-stack developer, designer, and BSIT student at Mapúa University, Makati. Open to project-based work and collaborations.",
    siteName: "James Erdee Berina",
  },
  twitter: {
    card: "summary_large_image",
    title: "James Erdee Berina | Full-Stack Developer & Designer",
    description:
      "Full-stack developer, designer, and BSIT student at Mapúa University, Makati. Open to project-based work and collaborations.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const fontVariables = [
    bricolage.variable,
    pinyonScript.variable,
    spaceMono.variable,
    syne.variable,
    instrumentSerif.variable,
  ].join(" ");

  return (
    <html lang="en" className={fontVariables}>
      <body className="bg-[#050505] text-[#F5F5F5] antialiased selection:bg-white selection:text-[#050505]">
        <SoundProvider>
          <SmoothScrollProvider>
            {children}
            <FilmGrain />
            <CustomCursor />
          </SmoothScrollProvider>
        </SoundProvider>
      </body>
    </html>
  );
}
