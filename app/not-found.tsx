import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site";

export const metadata: Metadata = { title: "Page not found — Jacen Salvador" };

export default function NotFound() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="grid-bg" aria-hidden="true" />

      <div className="page-shell">
        <SiteHeader />

        <main id="main">
          <section className="cs-hero" aria-labelledby="missing-title">
            <h1 id="missing-title" className="cs-title">Nothing here.</h1>
            <p className="cs-deck">
              This page doesn&rsquo;t exist. The link might be old, or there&rsquo;s a typo in
              the address.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" href="/#work">See my work</Link>
              <Link className="btn btn-quiet" href="/">Go to the home page</Link>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
