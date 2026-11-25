import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL } from "@/lib/seo/site-url";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const description =
  "A warm neighborhood yoga studio in Denver with small group classes, caring teachers, and room to grow at your own pace.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Fernlight Yoga Studio · Small-group yoga in Denver",
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Fernlight Yoga Studio",
    title: "Fernlight Yoga Studio · Small-group yoga in Denver",
    description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
