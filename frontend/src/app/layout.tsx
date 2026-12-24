import type { Metadata } from "next";
import { Anton, Archivo, Pirata_One, Rubik_Wet_Paint } from "next/font/google";
import "./globals.css";
import { DemoBanner } from "@/components/demo-banner";
import { SiteFooter } from "@/components/site-footer";
import { MainContent, SkipLink } from "@/components/skip-link";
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
        <SkipLink />
        {/*
          Together, so the header never hides under the notice. When the header gets smaller, the
          margin gives back the height it lost: the page under it must not move, or the browser
          loses the position on «atrás». The margin is outside the box, so it catches no clicks.
        */}
        <div className="sticky top-0 z-50 has-data-[compact=true]:mb-[27px] motion-safe:transition-[margin] motion-safe:duration-300 lg:has-data-[compact=true]:mb-[54px]">
          <DemoBanner />
          <SiteHeader />
        </div>
        <MainContent>{children}</MainContent>
        <SiteFooter />
      </body>
    </html>
  );
}
