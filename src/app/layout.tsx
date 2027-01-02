import { Suspense } from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { BlockTransition } from "@/components/ui/block-transition";
import { SITE_METADATA } from "@/config/site";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

export const metadata: Metadata = SITE_METADATA;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={plusJakartaSans.variable}>
      <body>
        {children}
        <Suspense fallback={null}>
          <BlockTransition />
        </Suspense>
      </body>
    </html>
  );
}
