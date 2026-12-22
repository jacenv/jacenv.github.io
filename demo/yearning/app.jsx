// The stage around Yearning's real screens: a phone, a caption, and window.demo,
// which record.mjs uses to move between screens.
import { useEffect, useReducer } from "react";
import { createRoot } from "react-dom/client";
import { STORY_QUESTIONS } from "@app/data";
import { saveChatHistory, saveExProfile } from "@app/profile";
import { useYearningStore } from "@app/store";
import { ConversationScreen } from "@app/screens/conversation-screen";
import { JourneyScreen } from "@app/screens/journey-screen";
import { LandingScreen } from "@app/screens/landing-screen";
import { LoadingScreen } from "@app/screens/loading-screen";
import { NameScreen } from "@app/screens/name-screen";
import { StoryQuestionScreen } from "@app/screens/story-question-screen";
import { TraitsScreen } from "@app/screens/traits-screen";
import { UploadScreen } from "@app/screens/upload-screen";
import { HISTORY, PROFILE } from "./script.js";

const layout = new URLSearchParams(location.search).get("layout") ?? "wide";
document.documentElement.dataset.layout = layout;
document.documentElement.style.setProperty("--phone-scale", { wide: "0.925", tall: "0.945", card: "0.92" }[layout]);

const none = () => {};
const reason = STORY_QUESTIONS.find((q) => q.id === "reason");

function screenFor(name) {
  const [kind, scenario] = name.split(":");
  switch (kind) {
    case "landing": return <LandingScreen onContinue={() => demo.show("name")} />;
    case "name": return <NameScreen onBack={none} onContinue={() => demo.show("traits")} />;
    case "traits": return <TraitsScreen onBack={none} onContinue={none} />;
    case "story":
      return <StoryQuestionScreen question={reason} progressStep={8} progressTotal={17} onBack={none} onContinue={() => demo.show("upload")} />;
    case "upload": return <UploadScreen onBack={none} onContinue={() => demo.show("loading")} />;
    case "loading": return <LoadingScreen onDone={() => demo.show("journey")} />;
    case "journey": return <JourneyScreen />;
    case "chat": return <ConversationScreen scenarioId={scenario} showBack />;
  }
}

const ease = (t) => 1 - (1 - t) ** 3;
function tween(ms, onStep, onDone) {
  const began = performance.now();
  requestAnimationFrame(function step() {
    const t = Math.min(1, (performance.now() - began) / ms);
    onStep(ease(t));
    if (t < 1) requestAnimationFrame(step);
    else onDone?.();
  });
}

const state = { screen: "landing", key: 0, leaving: null, slide: 1, caption: null, fade: 1, card: null, cardFade: 0, tap: null };
let render = none;
const set = (patch) => { Object.assign(state, patch); render(); };

const demo = {
  show(screen, how = "none") {
    const leaving = how === "none" ? null : { screen: state.screen, key: state.key, how };
    set({ screen, key: state.key + 1, leaving, slide: leaving ? 0 : 1 });
    if (leaving) tween(420, (slide) => set({ slide }), () => set({ leaving: null, slide: 1 }));
  },
  navigate(to) { if (to.pathname === "/chat") demo.show(`chat:${to.params.scenario}`, "push"); },
  caption(title, sub = "") {
    const swap = () => { set({ caption: { title, sub } }); tween(320, (fade) => set({ fade })); };
    if (state.caption) tween(180, (t) => set({ fade: 1 - t }), swap);
    else swap();
  },
  card(html) { set({ card: html }); tween(450, (cardFade) => set({ cardFade })); },
  tap(x, y) { set({ tap: { x, y, t: 0 } }); tween(420, (t) => set({ tap: { x, y, t } }), () => set({ tap: null })); },
  drag(x, y) { set({ tap: x == null ? null : { x, y, t: 0.3 } }); },
  seed(scenario, entries = HISTORY[scenario]) { saveChatHistory(scenario, entries); },
  forgetTraits() { useYearningStore.setState({ traits: [] }); },
  profile() { saveExProfile(PROFILE); useYearningStore.setState({ name: PROFILE.name, userName: PROFILE.userName }); },
};
window.demo = demo;

function Layer({ name, x, shade, z }) {
  return (
    <div className="layer" style={{ transform: `translateX(${x}%)`, zIndex: z }}>
      {screenFor(name)}
      {shade ? <div className="shade" style={{ opacity: shade }} /> : null}
    </div>
  );
}

function Stage() {
  const [, bump] = useReducer((n) => n + 1, 0);
  useEffect(() => { render = bump; }, []);
  const { screen, key, leaving, slide, caption, fade, card, cardFade, tap } = state;
  const pop = leaving?.how === "pop";
  return (
    <div className="stage">
      <div className="copy" style={{ opacity: fade, transform: `translateY(${(1 - fade) * 8}px)` }}>
        {caption ? <h1 dangerouslySetInnerHTML={{ __html: caption.title }} /> : null}
        {caption?.sub ? <p>{caption.sub}</p> : null}
      </div>
      <div className="phone-slot">
        <div className="device">
          <div className="screen">
            {leaving ? (
              <Layer key={leaving.key} name={leaving.screen} x={pop ? slide * 100 : slide * -30} shade={pop ? 0 : slide * 0.08} z={pop ? 2 : 1} />
            ) : null}
            <Layer key={key} name={screen} x={leaving ? (pop ? (1 - slide) * -30 : (1 - slide) * 100) : 0} shade={pop ? (1 - slide) * 0.08 : 0} z={pop ? 1 : 2} />
            <div className="status">
              <span>9:41</span>
              <svg width="66" height="13" viewBox="0 0 66 13" fill="#14131a">
                <rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="6" width="3" height="6" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" />
                <path d="M31 2.2c2.4 0 4.6.9 6.2 2.5l1.2-1.2A10.500 10.500 0 0 0 31 .4c-2.900 0-5.500 1.200-7.400 3.100l1.200 1.200A8.800 8.800 0 0 1 31 2.200Zm0 4c1.300 0 2.500.5 3.400 1.300l1.200-1.200A6.600 6.600 0 0 0 31 4.500c-1.800 0-3.400.7-4.600 1.800l1.200 1.200c.9-.8 2.100-1.300 3.400-1.300Zm2 2.700L31 11l-2-2.100a2.900 2.900 0 0 1 4 0Z" />
                <rect x="43.500" y=".5" width="19" height="11" rx="3.200" fill="none" stroke="#14131a" opacity=".4" /><rect x="45" y="2" width="16" height="8" rx="2" /><path d="M64 4v4c.8-.3 1.400-1.100 1.400-2S64.800 4.300 64 4Z" opacity=".5" />
              </svg>
            </div>
            <div className="island" />
            <div className="home" />
          </div>
        </div>
      </div>
      {tap ? (
        <div className="tap" style={{ left: tap.x, top: tap.y, opacity: 0.9 * (1 - tap.t ** 2), transform: `translate(-50%, -50%) scale(${0.7 + tap.t * 0.6})` }} />
      ) : null}
      {card ? <div className="card" style={{ opacity: cardFade }} dangerouslySetInnerHTML={{ __html: card }} /> : null}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<Stage />);
