import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from './components/Navbar';

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "BharatAgro - Farmer's Marketplace",
  description: "Connect directly with farmers and buyers for agricultural produce",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.className} dark`}>
      <body className="min-h-screen bg-black text-gray-100">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
