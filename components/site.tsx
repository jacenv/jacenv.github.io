import Image from "next/image";
import Link from "next/link";
import { contact, projects } from "@/lib/data";
import type { Project } from "@/lib/data";

export function Arrow() {
  return <span className="arrow" aria-hidden="true">↗</span>;
}

export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="14.5" />
      <circle cx="16" cy="16" r="9" />
      <path d="M16 1.5v29M1.5 16h29M5.8 5.8l20.4 20.4M26.2 5.8L5.8 26.2" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="Jacen Salvador, home">
        <Mark />
        <span>Jacen Salvador</span>
      </Link>
      <nav aria-label="Main">
        <Link href="/#work">Work</Link>
        <a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href={contact.resume} target="_blank" rel="noopener noreferrer">Resume</a>
      </nav>
    </header>
  );
}

export function StatusPill({ status }: { status: Project["status"] }) {
  return (
    <span className={`pill pill-${status.tone}`}>
      <span className="pill-dot" aria-hidden="true" />
      {status.label}
    </span>
  );
}

/** A real app screen inside a phone frame. Size it with --w. */
export function Phone({
  src,
  alt,
  height = 1302,
  priority = false,
}: {
  src: string;
  alt: string;
  height?: number;
  priority?: boolean;
}) {
  return (
    <span className="phone">
      <Image src={src} alt={alt} width={600} height={height} priority={priority} />
    </span>
  );
}

export function NextProject({ after }: { after: Project["id"] }) {
  const index = projects.findIndex((project) => project.id === after);
  const next = projects[(index + 1) % projects.length];
  return (
    <Link className="next-project" href={next.href}>
      <span className="next-label">Next project</span>
      <span className="next-title">
        {next.title} <span className="arrow" aria-hidden="true">→</span>
      </span>
      <span className="next-summary">{next.summary}</span>
    </Link>
  );
}

export function Contact({ label, title }: { label: string; title: string }) {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div>
        <p className="contact-label">{label}</p>
        <h2 id="contact-title">{title}</h2>
      </div>
      <a className="btn btn-primary" href={`mailto:${contact.email}`}>
        {contact.email}
      </a>
    </section>
  );
}
