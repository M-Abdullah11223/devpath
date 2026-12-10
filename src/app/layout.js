
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL("https://devpath.example"),
  title: {
    default: "DevPath — Learn. Build. Grow.",
    template: "%s | DevPath",
  },
  description:
    "A structured learning platform for developers. Explore courses, follow roadmaps, understand concepts, and build practical skills.",
  applicationName: "DevPath",
  keywords: [
    "DevPath",
    "programming",
    "web development",
    "software engineering",
    "DevOps",
    "cloud computing",
    "learning roadmaps",
  ],
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html data-scroll-behavior="smooth"
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-screen flex flex-col">
        <div className="relative isolate flex flex-1 flex-col">{children}</div>
      </body>
    </html>
  );
}
