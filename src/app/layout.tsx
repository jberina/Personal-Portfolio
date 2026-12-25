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
  title: "James Erdee Berina — BSIT Portfolio · Mapúa University Makati",
  description:
    "Portfolio of James Erdee Berina, 3rd-year BS Information Technology student at Mapúa University, Makati. Building web applications, systems & databases, and thoughtful user interfaces.",
  keywords: [
    "James Erdee Berina",
    "BSIT Portfolio",
    "Mapúa University Makati",
    "Web Development",
    "Full-Stack Developer",
    "UI/UX Design",
    "OJT Intern Philippines",
  ],
  authors: [{ name: "James Erdee Berina" }],
  creator: "James Erdee Berina",
  openGraph: {
    type: "website",
    locale: "en_PH",
    url: "https://jberina.vercel.app",
    title: "James Erdee Berina — BSIT Portfolio",
    description:
      "3rd-year BS Information Technology student at Mapúa University, Makati. Web Development, Systems & Databases, and UI/UX Design.",
    siteName: "James Erdee Berina",
  },
  twitter: {
    card: "summary_large_image",
    title: "James Erdee Berina — BSIT Portfolio",
    description:
      "3rd-year BS Information Technology student at Mapúa University, Makati. Open for OJT / IT Internship.",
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
