import type { Metadata } from "next";
import Link from "next/link";
import { getProject } from "@/lib/data";
import { Arrow, Contact, NextProject, SiteHeader, StatusPill } from "@/components/site";

const project = getProject("rift-recap");
const repo = project.external.url;

export const metadata: Metadata = {
  title: "Rift Recap — Jacen Salvador",
  description: project.summary,
  alternates: { canonical: "/riftrecap/" },
  openGraph: {
    title: "Rift Recap — Jacen Salvador",
    description: project.summary,
    type: "article",
  },
};

const facts = [
  { mark: "233", text: "tests, from the rate limiter to the scoring weights" },
  { mark: "3", text: "ranked queues tracked: solo, flex and Ranked 5s" },
  { mark: "0", text: "rate-limit or job-queue packages. Both are hand-written" },
  { mark: "1", text: "always-on TypeScript process and a Postgres database" },
];

const surfaces = [
  {
    name: "Squad report",
    detail:
      "When two or more linked friends finish a ranked game together, the bot posts the result, team objectives, and a row per player with champion portrait, KDA, CS/min, vision, a performance score and a badge. An MVP is named. Nobody else is ranked.",
  },
  {
    name: "Highlights",
    detail:
      "Pentakills and quadrakills, rank promotions, new server records and milestones each get their own card with an accent color, posted as a reply to the game that earned them.",
  },
  {
    name: "Session recap",
    detail:
      "A night of games together is grouped into one session. Ninety minutes after the last one ends, the bot posts the record, the Carry of the Night, and a link back to every report.",
  },
  {
    name: "Weekly awards",
    detail:
      "Every Sunday at 6 p.m. server time: Most MVPs, Game of the Week, Biggest LP Climb, Most Improved, Longest Win Streak and Duo of the Week. An award with no positive winner is left out.",
  },
];

const commands = [
  "/rate", "/profile", "/duo", "/stack", "/records",
  "/leaderboard", "/spotlight", "/squad", "/recap", "/link",
];

const notes = [
  {
    title: "A rate limiter per route",
    detail:
      "Riot limits each routing value separately, so the limiter keeps a pair of sliding windows (20 requests a second, 100 every two minutes) for each one. A 429 pauses only the route that hit it, for exactly as long as Retry-After says. Account and match calls keep flowing while the league route waits.",
  },
  {
    title: "A min-heap scheduler",
    detail:
      "Every linked player sits in a hand-written min-heap, keyed by their next poll time. Someone whose game ended in the last hour is checked every two minutes; everyone else every twenty. “Recently played” is measured from when a game ended, since a game is invisible until it does.",
  },
  {
    title: "Dedup before fetching",
    detail:
      "Match ids are checked against Postgres before anything is downloaded, so a five-stack game costs one match request and one timeline request, not five of each. Slash commands only read the database, so they answer instantly and never touch the API.",
  },
  {
    title: "Scoring that is fair across roles",
    detail:
      "Each stat is a percentile against all ten players in the lobby, never just the squad. Raw percentiles scored the role rather than the game: supports averaged 6.28 and top laners 4.87. Bending each percentile through per-role quartiles brought the spread across roles down to 0.13.",
  },
  {
    title: "A bug only real play could find",
    detail:
      "Sessions were first split by when a game started, so a 37-minute game was recapped 49 seconds after it ended and every session held exactly one game. Boundaries are now measured from the end, with a gap long enough to contain the whole next game.",
  },
  {
    title: "Every post fires exactly once",
    detail:
      "Records, milestones, recaps and awards write their row before they announce, so a crash costs one post instead of a duplicate. Anything automatic checks a three-hour freshness window, so a backfill or a full rescore leaves the database right and the channel quiet.",
  },
];

const rules = [
  {
    title: "Nothing mid-game",
    detail: "Nothing about a game in progress, and no advice while one is running.",
  },
  {
    title: "Nothing mean",
    detail:
      "Every badge, record and award is a best. There is no worst-player callout, no loss streak, no deaths leaderboard. A duo or lineup below an even record is never crowned.",
  },
  {
    title: "Nobody who didn’t sign up",
    detail:
      "Only friends who run /link are tracked. Enemy players are never named; their stats exist only for the lobby math.",
  },
  {
    title: "Your skill level",
    detail:
      "The 0–10 number scores one game. It is never presented as a player’s skill or rank.",
  },
];

export default function RiftRecapPage() {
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
              <a className="btn btn-primary" href={repo} target="_blank" rel="noopener noreferrer">
                {project.external.label} <Arrow />
              </a>
            </div>
          </section>

          <figure className="cs-video">
            <video
              src="/media/rift-recap-demo.mp4"
              poster="/media/rift-recap-demo.jpg"
              controls
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="One-minute walkthrough of Rift Recap's Discord cards"
            />
            <figcaption>
              One-minute walkthrough. Every card is a real message payload from the bot,
              drawn in a reconstruction of Discord&rsquo;s dark theme.
            </figcaption>
          </figure>

          <dl className="cs-facts">
            {facts.map((fact) => (
              <div key={fact.text}>
                <dt>{fact.mark}</dt>
                <dd>{fact.text}</dd>
              </div>
            ))}
          </dl>

          <section className="section" aria-labelledby="does-title">
            <h2 id="does-title" className="section-title">What it posts on its own</h2>
            <div className="cs-surfaces">
              {surfaces.map((surface) => (
                <article className="lab-card cs-surface" key={surface.name}>
                  <h3>{surface.name}</h3>
                  <p>{surface.detail}</p>
                </article>
              ))}
            </div>
            <div className="cs-commands">
              <span className="commands-label">And when you ask</span>
              <ul aria-label="Slash commands">
                {commands.map((command) => (
                  <li key={command}>{command}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="section" aria-labelledby="built-title">
            <div className="cs-split">
              <h2 id="built-title">The tricky parts</h2>
              <dl className="notes">
                {notes.map((note) => (
                  <div key={note.title}>
                    <dt>{note.title}</dt>
                    <dd>{note.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className="section" aria-labelledby="rules-title">
            <div className="cs-split">
              <h2 id="rules-title">What it will never post</h2>
              <dl className="notes">
                {rules.map((rule) => (
                  <div key={rule.title}>
                    <dt>{rule.title}</dt>
                    <dd>{rule.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className="section" aria-labelledby="stack-title">
            <div className="cs-split">
              <h2 id="stack-title">Built with</h2>
              <ul className="stack" aria-labelledby="stack-title">
                {[
                  "TypeScript", "Node", "discord.js v14", "Components V2", "Postgres",
                  "Supabase", "Prisma 7", "Zod", "Vitest", "Railway",
                ].map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </div>
          </section>

          <NextProject after="rift-recap" />
          <Contact label="Want the full story?" title="Ask me about the scoring." />
        </main>

        <footer className="site-footer">
          <p>© {new Date().getFullYear()} Jacen Salvador</p>
          <div className="footer-links">
            <Link href="/">Home</Link>
            <a href={repo} target="_blank" rel="noopener noreferrer">Source</a>
            <a href="#top">Back to top ↑</a>
          </div>
          <p className="cs-legal">
            Rift Recap isn&rsquo;t endorsed by Riot Games and doesn&rsquo;t reflect the
            views or opinions of Riot Games or anyone officially involved in producing or
            managing Riot Games properties. Riot Games, and all associated properties are
            trademarks or registered trademarks of Riot Games, Inc.
          </p>
        </footer>
      </div>
    </>
  );
}
