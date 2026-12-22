import type { Metadata } from "next";
import { CaseStudy } from "@/components/case-study";
import { getProject } from "@/lib/data";

const description = getProject("studio-avenue").summary;

export const metadata: Metadata = {
  title: "Studio Avenue — Jacen Salvador",
  description,
  alternates: { canonical: "/studio-avenue/" },
  openGraph: { title: "Studio Avenue — Jacen Salvador", description, type: "article" },
};

export default function StudioAvenuePage() {
  return (
    <CaseStudy
      id="studio-avenue"
      visual={
        <figure className="cs-video cs-video-studio">
          <video
            controls
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="Walkthrough of the Studio Avenue site: the homepage reel, selected projects, the work archive and a project page"
          >
            <source src="/media/studio-avenue-demo-tall.mp4" type="video/mp4" media="(max-width: 760px)" />
            <source src="/media/studio-avenue-demo.mp4" type="video/mp4" />
          </video>
          <figcaption>
            Recorded on the live site. All of the footage is Studio Avenue&rsquo;s work for their clients.
          </figcaption>
        </figure>
      }
    />
  );
}
