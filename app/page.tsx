import { contact, lastUpdated, projects, schoolProjects } from "@/lib/data";
import type { Project } from "@/lib/data";
import type { Metadata } from "next";
import Link from "next/link";
import { BotWindow } from "@/components/bot-window";
import { LoopVideo } from "@/components/loop-video";
import { SchoolArt } from "@/components/school-art";
import { Arrow, Contact, Phone, SiteHeader, StatusPill } from "@/components/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

function Thumb({ id }: { id: Project["id"] }) {
  return (
    <div className={`thumb thumb-${id}`} aria-hidden="true">
      <LoopVideo src={`/media/${id}-teaser.mp4`} poster={`/media/${id}-teaser.jpg`} />
    </div>
  );
}

/** The whole card is one link (.card-link stretches over it); the external link sits on top. */
function ProjectCard({ project }: { project: Project }) {
  return (
    <article
      className={`work-card${project.wide ? " work-card-wide" : ""}`}
      aria-labelledby={`${project.id}-title`}
    >
      <Thumb id={project.id} />
      <div className="card-body">
        <div className="card-meta">
          <span className="org">{project.org}</span>
          <StatusPill status={project.status} />
        </div>
        <h3 id={`${project.id}-title`} className="card-title">{project.title}</h3>
        <p className="card-summary">{project.summary}</p>
        <p className="card-result">{project.result}</p>
        <div className="card-foot">
          <Link className="btn btn-primary card-link" href={project.href}>
            More about {project.title} <span className="arrow" aria-hidden="true">→</span>
          </Link>
          <a
            className="text-link"
            href={project.external.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {project.external.label} <Arrow />
          </a>
        </div>
      </div>
    </article>
  );
}

export default function PortfolioPage() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="contours" aria-hidden="true" />

      <div className="page-shell">
        <SiteHeader />

        <main id="main">
          <section className="hero" id="top" aria-labelledby="hero-title">
            <div className="hero-copy">
              <h1 id="hero-title">
                Hey, I&rsquo;m <em>Jacen.</em>
              </h1>
              <p className="hero-intro">
                I&rsquo;m a software engineer in San Diego. I made an app for texting the one
                who got away. Now I&rsquo;m looking for my next team.
              </p>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#work">See my work</a>
                <a className="btn btn-quiet" href={`mailto:${contact.email}`}>Email me</a>
              </div>
            </div>

            <div className="hero-art">
              <Link className="hero-bot" href="/riftrecap/">
                <span className="hero-label"><b>Rift Recap</b> Discord bot</span>
                <span className="sr-only">Messages from my Discord bot: </span>
                <BotWindow />
              </Link>
              <Link className="hero-phone" href="/yearning/">
                <span className="hero-label"><b>Yearning</b> iPhone app</span>
                <Phone
                  src="/media/yearning-hero.jpg"
                  alt="Yearning, my iPhone app, showing a simulated conversation with an ex"
                  priority
                />
              </Link>
            </div>
          </section>

          <section id="work" className="section" aria-labelledby="work-title">
            <h2 id="work-title" className="section-title">Things I&rsquo;ve worked on</h2>
            <div className="work-grid">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </section>

          <section id="school" className="section" aria-labelledby="school-title">
            <h2 id="school-title" className="section-title">From school</h2>
            <div className="lab-grid">
              {schoolProjects.map((item) => (
                <article className="lab-card" key={item.name}>
                  <SchoolArt kind={item.kind} />
                  <div className="lab-body">
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                    <p className="lab-stack">{item.stack}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="about" className="section" aria-labelledby="about-title">
            <h2 id="about-title" className="section-title">About me</h2>
            <div className="about-grid">
              <p className="about-lead">
                When I&rsquo;m not coding, <em>I&rsquo;m probably climbing.</em>
              </p>
              <div className="about-copy">
                <p>
                  I graduated from San Diego State in May 2026 with a computer science degree.
                  I also worked at Chick-fil-A from 2022 to 2026, so I&rsquo;m comfortable in
                  a rush.
                </p>
                <p>
                  I like making things people actually use, then fixing what breaks once they
                  do. So far that&rsquo;s been an app, a Discord bot, and a sensor that tells
                  you when your water boils.
                </p>
                <p>
                  Outside of work I boulder, play volleyball, and get a few games in with
                  friends. Right now I&rsquo;m working on{" "}
                  <Link className="inline-link" href="/riftrecap/">Rift Recap</Link>.
                </p>
              </div>
            </div>
          </section>

          <Contact label="Hiring, or curious about something here?" title="Say hi." />
        </main>

        <footer className="site-footer">
          <p>© {new Date().getFullYear()} Jacen Salvador</p>
          <div className="footer-links">
            <a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={contact.resume} target="_blank" rel="noopener noreferrer">Resume</a>
            <a href="#top">Back to top ↑</a>
          </div>
          <p>Last updated {lastUpdated}</p>
        </footer>
      </div>
    </>
  );
}
