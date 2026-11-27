import type { Metadata } from "next";
import Link from "next/link";
import { fontVariables } from "./fonts";
import "./globals.css";
import { themeInitScript } from "@/lib/theme/theme";
import en from "@/i18n/dictionaries/en";

export const metadata: Metadata = {
  title: `${en.notFound.title} — ELYSIUM`,
};

/** Served for URLs that match no route at all (bypasses the locale layout). */
export default function GlobalNotFound() {
  return (
    <html lang="en" data-theme="light" data-scroll-behavior="smooth" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
        <p className="type-eyebrow text-accent-text">{en.notFound.eyebrow}</p>
        <h1 className="type-display-l mt-6 max-w-[14ch]">{en.notFound.title}</h1>
        <p className="type-lead mt-6 max-w-[32rem] text-muted-foreground">{en.notFound.body}</p>
        {/* "/" is resolved to the visitor's locale by the Proxy. */}
        <Link href="/" prefetch={false} className="type-eyebrow link-luxe mt-12">
          {en.pages.back}
        </Link>
      </body>
    </html>
  );
}
