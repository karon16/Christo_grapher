import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Christopher BH — Monochrome Street Photography",
    template: "%s — Christopher BH",
  },
  description:
    "Monochrome street photography by Christopher BH (@christo_grapher), based in Seoul and Pohang, South Korea. Quiet observation, geometry, hard shadow, and human passage.",
  openGraph: {
    title: "Christopher BH — Monochrome Street Photography",
    description:
      "Monochrome street photography from Seoul and Pohang, South Korea.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Christopher BH — Monochrome Street Photography",
    description:
      "Monochrome street photography from Seoul and Pohang, South Korea.",
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('cbh-theme');
    if (stored === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (stored === 'light') {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${inter.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--paper)] text-[var(--ink)] font-sans antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
