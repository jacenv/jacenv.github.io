// What the simulated ex says in the demo. The chat and apology lines are the
// ones in the app's own App Store screenshots.
const LINES = {
  main: [
    "i hear you. that's... a lot to say. i'm not gonna pretend i don't know why you're reaching out.",
    "i think we both know i wasn't giving you what you needed. and instead of being honest about that i just... let it fade. i'm sorry.",
  ],
  apology: [
    "hey. i owe you an apology. the way i let things fade instead of just talking to you— that was shitty. you deserved better than silence.",
    "i was a coward. kept telling myself id say it next time and then next time just never came.",
    "yeah i know. and i hate that i did that to you. you were always straight with me and i just... checked out instead of saying anything",
  ],
  goodbye: ["goodbye."],
};

const GUIDE = {
  apology:
    "notice how you're naming the hurt directly. if you want, try: 'what did you need from me then?' or just sit with the acknowledgment.",
};

// In "main" the history already holds one exchange; the apology room opens with no messages from you.
const OFFSET = { main: -2, apology: 0, goodbye: -1 };

export function replyFor({ messages, scenario, includeGuidance }) {
  const mine = messages.filter((m) => m.who === "me").length;
  return {
    reply: LINES[scenario][mine + OFFSET[scenario]],
    guidance: includeGuidance ? GUIDE[scenario] : undefined,
  };
}

export const PROFILE = {
  userName: "jacen",
  name: "maya",
  traits: ["short", "slow", "lowercase"],
  need: "closure",
};

/** The main chat, one message before the reply that matters. */
export const LATE_IN_MAIN = [
  { who: "me", text: "hey, are you there?" },
  { who: "ex", text: "yeah i'm here" },
  { who: "me", text: "i really miss you." },
  { who: "ex", text: LINES.main[0] },
];

export const HISTORY = {
  main: [
    { who: "me", text: "hey, are you there?" },
    { who: "ex", text: "yeah i'm here" },
  ],
  ask: [
    { who: "ex", text: "ok. ask me the one you keep coming back to. i'll answer it this time." },
    { who: "me", text: "was it real?" },
    { who: "ex", text: "yeah. it was real. that's why i didn't know how to end it." },
  ],
};

/** Twelve stand-in chat screenshots: bubbles only, no words. */
export function pickedScreenshots() {
  return Array.from({ length: 12 }, (_, n) => {
    let y = 74 + ((n * 13) % 20);
    let bubbles = "";
    for (let i = 0; i < 9; i++) {
      const mine = (n * 7 + i * 5) % 3 === 0;
      const w = 60 + ((n * 31 + i * 47) % 70);
      const h = 18 + ((n * 11 + i * 17) % 3) * 11;
      bubbles += `<rect x="${mine ? 170 - w : 10}" y="${y}" width="${w}" height="${h}" rx="9" fill="${mine ? "#2f7afa" : "#e4e3e1"}"/>`;
      y += h + 7;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 320" width="180" height="320"><rect width="180" height="320" fill="#fff"/><circle cx="90" cy="34" r="13" fill="#c8c6c2"/><rect x="72" y="52" width="36" height="5" rx="2.5" fill="#d9d7d4"/>${bubbles}</svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  });
}
