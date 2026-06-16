import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// ================================
// 🎨 FONTS (Geist Sans + Mono)
// ================================
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// ================================
// 🌐 METADATA (SEO IMPROVED)
// ================================
export const metadata = {
  title: "AI Product Search",
  description: "Smart AI-powered product search using Groq + MongoDB",
};

// ================================
// 🧱 ROOT LAYOUT
// ================================
export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {/* ================================ */}
        {/* MAIN APP WRAPPER */}
        {/* ================================ */}
        <div className="flex-1 w-full">
          {children}
        </div>
      </body>
    </html>
  );
}