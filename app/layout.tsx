import type { Metadata } from "next";
import { Cinzel } from "next/font/google";
import Link from "next/link";
import { LearnNav } from "@/components/LearnNav";
import "./globals.css";

const display = Cinzel({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "Questkeep Learn",
  description: "A storybook town where guides plan lessons for homeschooling, general education and tutoring.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={display.variable}>
      <body className="min-h-screen">
        <div className="mx-auto max-w-7xl px-4 py-6">
          <div className="learn learn-shell">
            <aside className="learn-side">
              <Link href="/" className="learn-brand">
                <img src="/art/compass.webp" alt="" />
                <span className="learn-word"><b>Questkeep</b><span>LEARN</span></span>
              </Link>
              <LearnNav />
            </aside>
            <main className="learn-main">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
