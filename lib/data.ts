export const siteUrl = "https://jacens.dev";

export const contact = {
  email: "jacenvsalvador@gmail.com",
  github: "https://github.com/jacenv",
  linkedin: "https://linkedin.com/in/jacensalvador",
  resume: "/jacen-resume.pdf",
};

export type Status = { label: string; tone: "live" | "shipped" | "lab" };

export type Project = {
  id: "yearning" | "studio-avenue" | "rift-recap";
  org: string;
  title: string;
  status: Status;
  /** One plain sentence: what it is, for someone who doesn't write code. */
  summary: string;
  /** The one thing worth remembering about it. */
  result: string;
  /** The page on this site. */
  href: string;
  /** Where the real thing lives. */
  external: { url: string; label: string };
  wide?: boolean;
};

export const projects: Project[] = [
  {
    id: "yearning",
    org: "Personal project",
    title: "Yearning",
    status: { label: "On the App Store", tone: "live" },
    summary:
      "An iPhone app where you text an AI version of your ex, say what you never got to say, and move on.",
    result: "66 sign-ups so far.",
    href: "/yearning/",
    external: {
      url: "https://apps.apple.com/us/app/yearning/id6778991849",
      label: "App Store",
    },
  },
  {
    id: "studio-avenue",
    org: "Client work",
    title: "Studio Avenue",
    status: { label: "Live", tone: "shipped" },
    summary:
      "A portfolio site for a VFX and post-production studio that the team can update without touching code.",
    result:
      "The studio runs it themselves. Their credits include Marc Jacobs, the Golden State Warriors and BLACKPINK.",
    href: "/studio-avenue/",
    external: { url: "https://studioavenue.co", label: "studioavenue.co" },
  },
  {
    id: "rift-recap",
    org: "Personal project",
    title: "Rift Recap",
    status: { label: "In progress", tone: "lab" },
    summary:
      "A Discord bot that watches your friends’ ranked League games and calls them like an esports caster.",
    result: "It only says nice things. Nobody gets called out for a bad game.",
    href: "/riftrecap/",
    external: {
      url: "https://github.com/Young-Fearless-Gifted/Rift-Recap",
      label: "Source on GitHub",
    },
    wide: true,
  },
];

export function getProject(id: Project["id"]): Project {
  return projects.find((project) => project.id === id)!;
}

export type CaseStudyContent = {
  story: string[];
  notes: { title: string; detail: string }[];
  stack: string[];
};

export const caseStudies: Record<"yearning" | "studio-avenue", CaseStudyContent> = {
  yearning: {
    story: [
      "You tell the app how they texted, what happened, and how it ended. If you still have screenshots of your old chats, you can add those too.",
      "Then you have four conversations. You finish the one that got cut off, ask the question you’ve been stuck on, hear an apology, and say goodbye.",
      "Then you’re done. The point is to get over someone, so the app is built to have an ending. It’s also upfront that every conversation is simulated, and nothing you write is ever sent to the real person.",
    ],
    notes: [
      {
        title: "Making it sound like them",
        detail:
          "What you say during setup becomes a persona: short replies, no capital letters, always late to answer. Each conversation then adds its own rules about who leads. In the apology, they speak first. In the goodbye, you get the last word.",
      },
      {
        title: "Keeping the guide out of their texts",
        detail:
          "A guide sits beside the chat and nudges you when you’re dodging something. The reply and the guide’s note come back from one DeepSeek call as two separate fields, checked with Zod, so the advice never shows up in your ex’s messages.",
      },
      {
        title: "Reading screenshots without uploading them",
        detail:
          "ML Kit reads the text on your phone. The app keeps the bubbles on the left, since those are theirs, and drops timestamps and read receipts. The image never leaves the device. Only the text from their side is sent on, to work out how they wrote.",
      },
      {
        title: "Keeping the AI bill under control",
        detail:
          "Every reply costs money, so there’s a limit on how fast you can send, a daily limit for free and paid accounts, and a cap across the whole app. Subscriptions are checked on the server through RevenueCat.",
      },
    ],
    stack: ["Expo", "React Native", "TypeScript", "Convex", "DeepSeek", "Zod", "RevenueCat", "Cloudflare"],
  },
  "studio-avenue": {
    story: [
      "Studio Avenue does VFX and post-production, so nearly everything on the site is video. The homepage opens on their reel, then each scroll hands the whole screen to one project. Every project also gets its own page.",
      "The team adds projects, swaps the reel and checks their changes in Sanity. Nobody has to edit code to put new work up.",
    ],
    notes: [
      {
        title: "Video files too big for the CMS",
        detail:
          "Sanity isn’t built for multi-gigabyte video, so the editor has its own upload field that sends files straight to Cloudflare R2, up to 5 GB each. Publishing also clears out files that nothing uses anymore.",
      },
      {
        title: "Swapping the homepage reel",
        detail:
          "A new reel replaces the old file, so old versions never pile up. The link changes with each upload, so browsers load the new one right away.",
      },
      {
        title: "Seeing edits before they’re public",
        detail:
          "Editors can preview unpublished changes on the real page before anyone else sees them, using Sanity’s live content API.",
      },
      {
        title: "Hosting that can be rebuilt from the repo",
        detail:
          "The site runs on Cloudflare Workers through OpenNext. The worker, the storage and how they connect are all declared in code with Alchemy.",
      },
    ],
    stack: ["Next.js", "TypeScript", "Sanity", "Cloudflare Workers", "R2", "Alchemy", "GSAP"],
  },
};

export const schoolProjects = [
  {
    name: "Systems & Cloud Lab",
    description:
      "Got OpenBSD, Ubuntu, Solaris and AIX running side by side and talking to each other, then ran containers on Azure.",
    stack: "Proxmox, Docker, Kubernetes",
    kind: "systems" as const,
  },
  {
    name: "Speech Emotion Recognition",
    description:
      "Guesses which of four emotions is in someone’s voice. It was right 76% of the time on a small test set of 21 clips.",
    stack: "Python, scikit-learn, Librosa",
    kind: "speech" as const,
  },
  {
    name: "Water Boiling Monitor",
    description:
      "A Wi-Fi sensor that tells you when your water boils. It checks every ten seconds but only alerts you once.",
    stack: "Arduino, C++, HTTP",
    kind: "water" as const,
  },
];

export const lastUpdated = "12/26";
