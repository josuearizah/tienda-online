import type { Metadata } from "next";
import { Anton, Archivo, Pirata_One, Rubik_Wet_Paint } from "next/font/google";
import "./globals.css";
import { DemoBanner } from "@/components/demo-banner";
import { SiteHeader } from "@/components/site-header";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/copy";

// Typefaces approved for the brand (DESIGN.md). next/font serves them from the store itself.
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"] });
const pirata = Pirata_One({ variable: "--font-pirata", weight: "400", subsets: ["latin"] });
const graffiti = Rubik_Wet_Paint({ variable: "--font-graffiti-face", weight: "400", subsets: ["latin"] });
const anton = Anton({ variable: "--font-anton", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${archivo.variable} ${pirata.variable} ${graffiti.variable} ${anton.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <DemoBanner />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
