import { contact, lastUpdated, projects, schoolProjects } from "@/lib/data";
import type { Project } from "@/lib/data";
import Link from "next/link";
import { Arrow, Contact, Phone, SiteHeader, StatusPill } from "@/components/site";

function Thumb({ id }: { id: Project["id"] }) {
  if (id === "yearning") {
    return (
      <div className="thumb thumb-yearning" aria-hidden="true">
        <Phone src="/media/yearning-steps.jpg" alt="" />
        <Phone src="/media/yearning-apology.jpg" alt="" height={1064} />
      </div>
    );
  }
  if (id === "studio-avenue") {
    return (
      <div className="thumb thumb-studio" aria-hidden="true">
        <div className="frames">
          <span /><span /><span /><span /><span /><span />
        </div>
        <div className="scrub"><b /></div>
      </div>
    );
  }
  return (
    <div className="thumb thumb-rift" aria-hidden="true">
      <video
        src="/media/rift-recap-teaser.mp4"
        poster="/media/rift-recap-teaser.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
      />
    </div>
  );
}

function LabThumb({ kind }: { kind: "terminal" | "wave" | "gauge" }) {
  if (kind === "terminal") {
    return (
      <div className="lab-thumb lab-terminal" aria-hidden="true">
        <div className="dots"><i /><i /><i /></div>
        <p><span>$</span> kubectl get pods</p>
        <p className="dim">web-7f9c Running</p>
        <p className="dim">nfs-0 Running</p>
      </div>
    );
  }
  if (kind === "wave") {
    return (
      <div className="lab-thumb lab-wave" aria-hidden="true">
        {[34, 62, 28, 88, 52, 70, 40, 96, 44, 66, 24, 58].map((h, i) => (
          <span key={i} style={{ height: `${h}%` }} />
        ))}
      </div>
    );
  }
  return (
    <div className="lab-thumb lab-gauge" aria-hidden="true">
      <svg viewBox="0 0 120 70">
        <path className="track" d="M12 62a48 48 0 0 1 96 0" />
        <path className="fill" d="M12 62a48 48 0 0 1 96 0" />
      </svg>
      <span className="reading">100°C</span>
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
      <div className="grid-bg" aria-hidden="true" />

      <div className="page-shell">
        <SiteHeader />

        <main id="main">
          <section className="hero" id="top" aria-labelledby="hero-title">
            <div className="hero-copy">
              <h1 id="hero-title">
                Hey, I&rsquo;m <em>Jacen.</em>
              </h1>
              <p className="hero-intro">
                I&rsquo;m a software engineer in San Diego. I made an app for texting the ex
                who&rsquo;s never going to text back. Now I&rsquo;m looking for my next team.
              </p>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#work">See my work</a>
                <a className="btn btn-quiet" href={`mailto:${contact.email}`}>Email me</a>
              </div>
            </div>

            <Link className="hero-phone" href="/yearning/">
              <Phone
                src="/media/yearning-chat.jpg"
                alt="Yearning, my iPhone app, showing a simulated conversation with an ex"
                priority
              />
            </Link>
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
                  <LabThumb kind={item.kind} />
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <p className="lab-stack">{item.stack}</p>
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
