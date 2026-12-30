import localFont from "next/font/local";
import { site } from "@/lib/site";
import "./globals.css";
const montserrat = localFont({
  src: "../node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
});
export const metadata = { metadataBase: new URL(site) };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-IN">
      <body className={montserrat.className}>{children}</body>
    </html>
  );
}
