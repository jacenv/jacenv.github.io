import Image from "next/image";

/** A real Rift Recap post, copied from the bot's own preview data. */
export function BotMessage() {
  return (
    <span className="bot-message">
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
        <span className="bot-time">Today at 9:41 PM</span>
      </span>
      <span className="bot-embed">
        <span>
          <span className="bot-title">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path fill="#f4722b" d="M10.6 1c.5 3-1 4.3-2.4 6C7.6 6.4 7.4 5.6 7.4 4.7 5 6.6 3.4 9.1 3.4 12a6.6 6.6 0 0 0 13.2 0c0-2.3-.9-4-2-5.4-.1 1-.5 1.8-1.200 2.300C13.500 5.700 12.500 2.700 10.600 1z" />
              <path fill="#ffcf4a" d="M10.200 9.200c.2 1.500-.6 2.200-1.300 3-.4-.3-.6-.7-.7-1.200-.9.800-1.500 1.900-1.500 3.100a3.300 3.300 0 0 0 6.600 0c0-2-1.600-3.200-3.100-4.900z" />
            </svg>
            PENTAKILL
          </span>
          <b>bibi</b> on Ahri · 11 kills that game
        </span>
        <Image src="/media/rift-recap-ahri.jpg" alt="" width={80} height={80} />
      </span>
    </span>
  );
}
