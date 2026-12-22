import type { Metadata } from "next";
import { CaseStudy } from "@/components/case-study";
import { getProject } from "@/lib/data";

const description = getProject("studio-avenue").summary;

export const metadata: Metadata = {
  title: "Studio Avenue — Jacen Salvador",
  description,
  openGraph: { title: "Studio Avenue — Jacen Salvador", description, type: "article" },
};

export default function StudioAvenuePage() {
  return <CaseStudy id="studio-avenue" />;
}
