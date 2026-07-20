import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "SentinelAI — National Digital Fraud Intelligence Platform",
  description:
    "AI-powered fraud detection and intelligence platform protecting Indian citizens from digital arrest scams, UPI fraud, and organized fraud networks.",
  keywords: [
    "fraud detection",
    "digital arrest scam",
    "UPI fraud",
    "cybercrime",
    "India",
    "AI",
    "SentinelAI",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} font-sans bg-dark-900 text-white antialiased`}
      >
        {children}
        <Toaster
          theme="dark"
          position="top-right"
          toastOptions={{
            style: {
              background: "rgba(26, 26, 36, 0.95)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              color: "#fff",
              backdropFilter: "blur(16px)",
            },
          }}
        />
      </body>
    </html>
  );
}
