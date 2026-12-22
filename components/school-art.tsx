import Image from "next/image";

/** What `uname -s` prints on each of the four systems from the lab. */
const systems = [
  { host: "openbsd", uname: "OpenBSD" },
  { host: "ubuntu", uname: "Linux" },
  { host: "solaris", uname: "SunOS" },
  { host: "aix", uname: "AIX" },
];

/** Test clips per emotion and how many the model got right (16 of 21). */
const emotions = [
  { name: "Angry", right: 6, clips: 6 },
  { name: "Happy", right: 5, clips: 6 },
  { name: "Neutral", right: 2, clips: 3 },
  { name: "Sad", right: 3, clips: 6 },
];

function Clip({ right }: { right: boolean }) {
  return (
    <svg className={right ? "clip" : "clip clip-missed"} viewBox="0 0 26 18">
      {[6, 12, 18, 10, 5].map((height, i) => (
        <rect key={i} x={1 + i * 5.2} y={9 - height / 2} width="3" height={height} rx="1.5" />
      ))}
    </svg>
  );
}

export function SchoolArt({ kind }: { kind: "systems" | "speech" | "water" }) {
  if (kind === "systems") {
    return (
      <div className="lab-art art-systems" aria-hidden="true">
        {systems.map(({ host, uname }) => (
          <div className="term" key={host}>
            <p className="term-bar"><i /><i /><i /><span>{host}</span></p>
            <p className="term-cmd"><b>$</b> uname -s</p>
            <p className="term-out">{uname}</p>
          </div>
        ))}
      </div>
    );
  }
  if (kind === "speech") {
    return (
      <div
        className="lab-art art-speech"
        role="img"
        aria-label={`Clips it got right: ${emotions
          .map(({ name, right, clips }) => `${name.toLowerCase()} ${right} of ${clips}`)
          .join(", ")}`}
      >
        <p className="speech-title">Clips it got right</p>
        {emotions.map(({ name, right, clips }) => (
          <div className="speech-row" key={name}>
            <span>{name}</span>
            <span className="clips">
              {Array.from({ length: clips }, (_, i) => <Clip key={i} right={i < right} />)}
            </span>
            <span className="speech-count">{right} of {clips}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="lab-art art-water">
      <Image
        src="/media/water-monitor.jpg"
        alt="The Wi-Fi board with its light on, held next to the metal temperature probe"
        width={1120}
        height={700}
      />
      <div className="alert" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4" /></svg>
        <p><span>ntfy</span>Your water is boiling!</p>
        <time>now</time>
      </div>
    </div>
  );
}
