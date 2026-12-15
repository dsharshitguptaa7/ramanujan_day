import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#080D1B",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title:
    "Ramanujan Day 2026 | Department of Mathematics, CSJMU Kanpur — National Mathematics Day",
  description:
    "Beyond Numbers. Beyond Imagination. Join Ramanujan Day 2026 on 22 December 2026, organized by the Department of Mathematics, School of Basic Sciences, Chhatrapati Shahu Ji Maharaj University, Kanpur. Participate in AI Film Making, Poster Making, Mathematics Quiz, and PPT Presentation competitions.",
  keywords: [
    "Ramanujan Day 2026",
    "National Mathematics Day",
    "Srinivasa Ramanujan",
    "CSJMU Kanpur",
    "Chhatrapati Shahu Ji Maharaj University",
    "Department of Mathematics",
    "School of Basic Sciences",
    "Mathematics Competitions",
  ],
  openGraph: {
    title: "RAMANUJAN DAY 2026 — Beyond Numbers. Beyond Imagination.",
    description:
      "Celebrating National Mathematics Day on 22 December 2026 at the Department of Mathematics, School of Basic Sciences, CSJMU Kanpur.",
    type: "website",
    locale: "en_IN",
    siteName: "Ramanujan Day 2026 — CSJMU Kanpur",
  },
  twitter: {
    card: "summary_large_image",
    title: "RAMANUJAN DAY 2026 — CSJMU Kanpur",
    description:
      "Where Imagination Meets Infinity. 22 December 2026 · Department of Mathematics, School of Basic Sciences, CSJMU.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-[#080D1B] text-[#F5F3ED] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#D6AE55] focus:text-[#080D1B] focus:font-semibold focus:rounded-md"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
