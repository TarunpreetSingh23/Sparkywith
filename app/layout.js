"use client";

import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Toaster } from "react-hot-toast";
import { usePathname } from "next/navigation";
import SessionWrapper from "@/components/SessionWrapper";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const hideLayout = pathname === "/onboarding";

  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased bg-gray-50 overflow-x-hidden`}>
        <SessionWrapper>
          {!hideLayout && <Navbar />}

          <main
            className={`
              ${!hideLayout ? "pt-[62px] md:pt-[70px] pb-[72px] md:pb-0" : ""}
            `}
          >
            {children}
            <Toaster position="top-right" />
          </main>

          {!hideLayout && <Footer />}
        </SessionWrapper>
      </body>
    </html>
  );
}
