import Navbar from "@/components/layout/Navbar";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { SavedListingsProvider } from "@/components/context/SavedListingsContext";
import { CompareListingsProvider } from "@/components/context/CompareListingsContext";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/components/context/AuthContext";
import AuroraBackground from "@/components/ui/AuroraBackground";
import ChatWidget from "@/components/chat/ChatWidget";
import { LanguageProvider } from "@/components/context/LanguageContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Home-in — AI-Powered Rental Discovery",
  description:
    "Find the right rental faster, safer, and smarter. Home-in uses AI to match you with homes, score affordability, and surface neighborhood insights.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
  <AuroraBackground />
  <LanguageProvider>
    <AuthProvider>
      <SavedListingsProvider>
        <CompareListingsProvider>
          <Navbar />
          {children}
          <ChatWidget />
          <Toaster
  position="top-center"
  toastOptions={{
    success: {
      duration: 500,
    },
    error: {
      duration: 1500,
    },
  }}
/>
        </CompareListingsProvider>
      </SavedListingsProvider>
    </AuthProvider>
  </LanguageProvider>
</body>
    </html>
  );
}
