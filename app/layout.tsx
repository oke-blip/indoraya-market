import type { Metadata } from "next";
import "./globals.css";
import { GlobalCartToast } from "@/components/ui/global-cart-toast";

export const metadata: Metadata = {
  title: "INDORAYA Grosir Prototype",
  description: "Frontend prototype for INDORAYA Grosir",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <GlobalCartToast />
      </body>
    </html>
  );
}
