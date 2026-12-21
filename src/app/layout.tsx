import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Newsreader } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { KineticGrid } from "@/components/ui/kinetic-grid";
import {
  SITE_AFFILIATION,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_PROFILES,
  SITE_ROLE,
  SITE_URL,
} from "@/lib/site";
import "./globals.css";

// Body: IBM Plex Sans (clean, technical, very legible). Headings: Newsreader, a refined editorial serif
// with an optical-size axis so large titles get finer detail. Labels: IBM Plex Mono, the matching mono.
const plexSans = IBM_Plex_Sans({ variable: "--font-plex-sans", subsets: ["latin"] });

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const title = `${SITE_NAME} | Molecular Dynamics & Computational Chemistry`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  keywords: [
    "Miteshkumar Moirangthem",
    "molecular dynamics",
    "computational chemistry",
    "nanoparticles",
    "hydrogels",
    "surface coatings",
    "atmospheric water harvesting",
    "IIT Ropar",
    "NimbusMD",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: SITE_NAME,
    title,
    description: SITE_DESCRIPTION,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0e1a" },
  ],
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_NAME,
  url: SITE_URL,
  image: `${SITE_URL}/images/profile/avatar.jpg`,
  jobTitle: SITE_ROLE,
  description: SITE_DESCRIPTION,
  affiliation: { "@type": "CollegeOrUniversity", name: SITE_AFFILIATION },
  worksFor: { "@type": "Organization", name: "NimbusMD Private Limited", url: "https://nimbusmd.co.in" },
  knowsAbout: [
    "Molecular dynamics",
    "Computational chemistry",
    "Nanomaterials",
    "Hydrogels",
    "Surface coatings",
  ],
  sameAs: SITE_PROFILES,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plexSans.variable} ${newsreader.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <KineticGrid />
          <div className="relative z-10 flex min-h-full flex-col">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  );
}
