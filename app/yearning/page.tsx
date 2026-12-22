import type { Metadata } from "next";
import { CaseStudy } from "@/components/case-study";
import { getProject } from "@/lib/data";

const description = getProject("yearning").summary;

export const metadata: Metadata = {
  title: "Yearning — Jacen Salvador",
  description,
  alternates: { canonical: "/yearning/" },
  openGraph: { title: "Yearning — Jacen Salvador", description, type: "article" },
};

const facts = [
  { mark: "4", text: "conversations, in order, ending with a goodbye" },
  { mark: "8", text: "texting habits to swipe through, like “never used capitals”" },
  { mark: "7–10s", text: "before they start typing, because nobody answers instantly" },
  { mark: "35", text: "words at most from the guide, so it nudges and doesn’t lecture" },
];

const conversations = [
  {
    name: "Finish the conversation",
    detail: "Pick up where it got cut off and say the part you never got to.",
  },
  {
    name: "Ask the question",
    detail: "The one you’ve been stuck on. You ask, and this time they answer.",
  },
  {
    name: "Hear them take responsibility",
    detail: "They text first, with the apology you didn’t get.",
  },
  {
    name: "Say goodbye",
    detail: "The last step. When you’re ready, in your own words.",
  },
];

const lines = [
  {
    title: "It won’t get your hopes up",
    detail:
      "The AI is told never to say it misses you, suggest meeting up, or leave a door open. If you push, its job is to be kind and final.",
  },
  {
    title: "It won’t pretend to be real",
    detail:
      "The word “simulated” sits under their name in every chat, and nothing you write reaches the actual person.",
  },
  {
    title: "It won’t play therapist",
    detail:
      "If someone sounds like they’re in crisis, the AI is told to point them to a person they trust.",
  },
];

export default function YearningPage() {
  return (
    <CaseStudy
      id="yearning"
      visual={
        <>
          <figure className="cs-video cs-video-yearning">
            <video
              controls
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="One-minute walkthrough of Yearning, from describing an ex to saying goodbye"
            >
              <source src="/media/yearning-demo-tall.mp4" type="video/mp4" media="(max-width: 760px)" />
              <source src="/media/yearning-demo.mp4" type="video/mp4" />
            </video>
            <figcaption>
              One-minute walkthrough. These are the app&rsquo;s own screens, filmed in a browser
              with a made-up ex, scripted replies and shorter waits.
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
        </>
      }
    >
      <section className="section" aria-labelledby="talks-title">
        <h2 id="talks-title" className="section-title">The four conversations</h2>
        <ol className="cs-surfaces">
          {conversations.map((conversation) => (
            <li className="lab-card cs-surface" key={conversation.name}>
              <h3>{conversation.name}</h3>
              <p>{conversation.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" aria-labelledby="lines-title">
        <div className="cs-split">
          <h2 id="lines-title">What it won&rsquo;t do</h2>
          <dl className="notes">
            {lines.map((line) => (
              <div key={line.title}>
                <dt>{line.title}</dt>
                <dd>{line.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </CaseStudy>
  );
}
