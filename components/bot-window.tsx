import Image from "next/image";

/** Real Rift Recap posts, copied from the bot's own preview data. */
const posts = [
  {
    kind: "penta",
    title: "PENTAKILL",
    who: "bibi",
    playing: " on Ahri",
    detail: "11 kills that game",
    portrait: "/media/rift-recap-ahri.jpg",
  },
  {
    kind: "record",
    title: "NEW SERVER RECORD",
    who: "notkael",
    detail: "Most kills in a game: 17",
    portrait: "/media/rift-recap-aphelios.jpg",
  },
  { kind: "rank", title: "RANK UP", who: "fumu", detail: "Gold III → Gold II" },
];

function TitleIcon({ kind }: { kind: string }) {
  if (kind === "record") {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path fill="#ffcf4a" d="M5 2h10v2h3v2.500a4 4 0 0 1-3.600 4A5 5 0 0 1 11 13.400V16h3v2H6v-2h3v-2.600a5 5 0 0 1-3.400-2.900A4 4 0 0 1 2 6.500V4h3zm0 4H4v.5c0 .8.400 1.500 1 1.800zm10 0v2.300c.6-.3 1-1 1-1.800V6z" />
      </svg>
    );
  }
  if (kind === "rank") {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path fill="#57c878" d="M10 2l7.5 8H13v8H7v-8H2.5z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path fill="#f4722b" d="M10.6 1c.5 3-1 4.3-2.4 6C7.6 6.4 7.4 5.6 7.4 4.7 5 6.6 3.4 9.1 3.4 12a6.6 6.6 0 0 0 13.2 0c0-2.3-.9-4-2-5.4-.1 1-.5 1.8-1.200 2.300C13.500 5.700 12.500 2.700 10.600 1z" />
      <path fill="#ffcf4a" d="M10.200 9.200c.2 1.500-.6 2.200-1.300 3-.4-.3-.6-.7-.7-1.200-.9.800-1.500 1.900-1.500 3.100a3.300 3.300 0 0 0 6.600 0c0-2-1.600-3.200-3.100-4.900z" />
    </svg>
  );
}

/** A small Discord window showing the bot posting in its channel. */
export function BotWindow() {
  return (
    <span className="bot-window">
      <span className="bot-channel"><i>#</i> rift-recap</span>
      <span className="bot-posts">
        <span className="bot-head">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <defs>
              <linearGradient id="bot-ring" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#c89b3c" />
                <stop offset="1" stopColor="#7b5cff" />
              </linearGradient>
            </defs>
            <circle cx="16" cy="16" r="16" fill="#1e1f22" />
            <circle cx="16" cy="16" r="10" fill="none" stroke="url(#bot-ring)" strokeWidth="2" />
            <path d="M10.5 20l3.8-6 2.4 3.4 1.6-2 3.2 4.6z" fill="url(#bot-ring)" />
          </svg>
          Rift Recap <span className="bot-tag">APP</span>
          <span className="bot-time">9:41 PM</span>
        </span>
        {posts.map((post) => (
          <span className={`bot-embed bot-${post.kind}`} key={post.kind}>
            <span className="bot-title"><TitleIcon kind={post.kind} />{post.title}</span>
            <span className="bot-text">
              <b>{post.who}</b>{post.playing}<span className="bot-dot"> · </span>
              <span className="bot-detail">{post.detail}</span>
            </span>
            {post.portrait && <Image src={post.portrait} alt="" width={80} height={80} />}
          </span>
        ))}
      </span>
    </span>
  );
}
