import Link from "next/link";
import { caseStudies, getProject } from "@/lib/data";
import { Arrow, Contact, NextProject, SiteHeader, StatusPill } from "@/components/site";

export function CaseStudy({
  id,
  visual,
  children,
}: {
  id: keyof typeof caseStudies;
  visual?: React.ReactNode;
  /** Extra sections, shown between "What it does" and "The tricky parts". */
  children?: React.ReactNode;
}) {
  const project = getProject(id);
  const { story, notes, stack } = caseStudies[id];

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="grid-bg" aria-hidden="true" />

      <div className="page-shell">
        <SiteHeader />

        <main id="main">
          <section className="cs-hero" id="top" aria-labelledby="cs-title">
            <Link className="cs-back" href="/#work">
              <span aria-hidden="true">←</span> All work
            </Link>
            <div className="card-meta cs-meta">
              <span className="org">{project.org}, 2026</span>
              <StatusPill status={project.status} />
            </div>
            <h1 id="cs-title" className="cs-title">{project.title}</h1>
            <p className="cs-deck">{project.summary}</p>
            <div className="cs-links">
              <a
                className="btn btn-primary"
                href={project.external.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {id === "yearning" ? "Get it on the App Store" : `Visit ${project.external.label}`}{" "}
                <Arrow />
              </a>
            </div>
          </section>

          {visual}

          <section className="section" aria-labelledby="does-title">
            <div className="cs-split">
              <h2 id="does-title">What it does</h2>
              <div className="cs-story">
                {story.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                <p className="cs-result">{project.result}</p>
              </div>
            </div>
          </section>

          {children}

          <section className="section" aria-labelledby="built-title">
            <div className="cs-split">
              <h2 id="built-title">The tricky parts</h2>
              <div>
                <dl className="notes">
                  {notes.map((note) => (
                    <div key={note.title}>
                      <dt>{note.title}</dt>
                      <dd>{note.detail}</dd>
                    </div>
                  ))}
                </dl>
                <h3 className="stack-title">Built with</h3>
                <ul className="stack">
                  {stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <NextProject after={id} />
          <Contact label="Questions about this one?" title="Ask me anything." />
        </main>

        <footer className="site-footer">
          <p>© {new Date().getFullYear()} Jacen Salvador</p>
          <div className="footer-links">
            <Link href="/">Home</Link>
            <a href="#top">Back to top ↑</a>
          </div>
        </footer>
      </div>
    </>
  );
}
