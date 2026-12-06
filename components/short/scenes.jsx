import { useId } from "react";

/*
 * Scene visuals for "Why AI Can't Steal Your Job", drawn on a fixed 288×512
 * stage (9:16). Each scene is remounted when it becomes active, which restarts
 * its CSS animations; all timings below are ms from the start of the scene.
 *
 * Timings are authored at the storyboard's pace (AUTHORED below). The player
 * sets `--k` on the stage (playback length / authored length), and every
 * delay and duration is multiplied by it, so pacing is controlled from data.
 *
 * Convention: an element's resting style is its FINAL frame. Animations play
 * it in with fill-mode `both`, so with prefers-reduced-motion (animations
 * disabled) the visitor sees each scene's finished state.
 */

export const STAGE_W = 288;
export const STAGE_H = 512;

/** Length (ms) each scene's timeline was authored for. */
export const AUTHORED = {
  hook: 4000,
  hand: 9000,
  paths: 11000,
  result: 7000,
  summary: 4000,
  sand: 17000,
  window: 11000,
  rule: 11000,
  rebuild: 17000,
};

/**
 * Sound-effect cues per scene: [authored ms, effect name from audio.js].
 * They share the authored timeline above, so they stay in sync at any pace.
 * (A dropped ball lands ~600ms after its DropBall `at`.)
 */
export const CUES = {
  hook: [[300, "swish"], [1700, "thud"]],
  hand: [[400, "pop"], [900, "shimmer"], [6000, "drop"]],
  paths: [[700, "swish"], [3700, "drop"], [3900, "swish"], [4900, "glitch"], [7600, "drop"], [7800, "swish"], [10200, "drop"]],
  result: [[1300, "tick"], [2300, "tick"], [3300, "tick"]],
  summary: [[250, "swish"]],
  sand: [[900, "sand"], [5600, "drop"], [7000, "tick"], [9000, "question"], [10000, "thud"]],
  window: [
    [600, "pop"], [3400, "crumble"], [4300, "tink"], [5100, "crack"], [5600, "crack"],
    [5700, "shake"], [6400, "shatter"], [6450, "collapse"], [8300, "thud"],
  ],
  rule: [[2300, "swish"], [3400, "whoosh"], [4500, "pop"], [6600, "drop"], [7200, "verified"]],
  rebuild: [
    [600, "question"], [700, "shake"], [2600, "shake"], [5400, "whoosh"],
    [6600, "tick"], [7400, "tick"], [8200, "tick"], [9000, "tick"],
    [10800, "snap"], [11300, "snap"], [12500, "drop"], [12900, "verified"],
  ],
};

/* ------------------------------------------------------------------ helpers */

const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
/** Authored milliseconds, scaled by the stage's playback factor `--k`. */
const ms = (v) => `calc(${v}ms * var(--k, 1))`;
const step = (name, delay, dur = 450, fill = "both", ease = EASE) => `${name} ${ms(dur)} ${ease} ${ms(delay)} ${fill}`;
const play = (...steps) => ({ animation: steps.filter(Boolean).join(", ") });

export function anim(name, delay = 0, duration = 500) {
  return play(step(name, delay, duration));
}

/** Seeded PRNG so server and client render identical "random" layouts. */
function rng(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Visible from `at`; with `until`, hidden again from then on (resting state: hidden). */
function Show({ at = 0, until, name = "short-in", dur = 450, className = "", style, children }) {
  const steps = [step(name, at, dur)];
  if (until != null) steps.push(step("short-out", until, 300, "forwards"));
  return (
    <div className={`${until != null ? "opacity-0 " : ""}${className}`} style={{ ...style, ...play(...steps) }}>
      {children}
    </div>
  );
}

/** Absolutely positioned box on the stage. Never animated itself (keeps transforms free). */
function At({ x = 0, y = 0, w, h, className = "", style, children }) {
  return (
    <div className={`absolute ${className}`} style={{ left: x, top: y, width: w, height: h, ...style }}>
      {children}
    </div>
  );
}

/** On-screen headline at the top of the frame. */
function Title({ at = 200, until, top = 34, size = 15, className = "", children }) {
  return (
    <Show
      at={at}
      until={until}
      className={`absolute inset-x-5 text-center font-display leading-snug font-semibold text-balance text-fg ${className}`}
      style={{ top, fontSize: size }}
    >
      {children}
    </Show>
  );
}

/* --------------------------------------------------------------- jar & ball */

const GLASS_STROKE = "#7db6ee";
const GLASS_FILL = "#1a2537";
const SAND_TEXT = "#d2b380";

// Jar geometry in a 90×110 box: a bottle with a capped neck.
const JAR_BODY = "M32 3 V18 H14 Q6 18 6 26 V100 Q6 106 12 106 H78 Q84 106 84 100 V26 Q84 18 76 18 H58 V3";
const JAR_CAP = "M26 3 H64";
const OUTLINE = [
  [32, 2], [32, 18], [14, 18], [6, 26], [6, 100], [12, 106],
  [78, 106], [84, 100], [84, 26], [76, 18], [58, 18], [58, 2],
];
const PIECES = {
  neck: "M26 3 H64 M32 3 V18 M58 3 V18",
  left: "M32 18 H14 Q6 18 6 26 V96",
  right: "M58 18 H76 Q84 18 84 26 V96",
  bottom: "M6 96 V100 Q6 106 12 106 H78 Q84 106 84 100 V96",
};
const jarH = (w) => (w * 110) / 90;
/** Centre of a ball resting at the bottom of a jar placed at (x, y) with width w. */
const ballRest = (x, y, w = 90) => [x + w / 2, y + (95 * w) / 90];

function GlassJar({ w = 90, fill = true }) {
  return (
    <svg width={w} height={jarH(w)} viewBox="0 0 90 110" fill="none" overflow="visible" aria-hidden="true">
      <path d={JAR_BODY} fill={fill ? GLASS_FILL : "none"} stroke={GLASS_STROKE} strokeWidth="2.2" strokeLinejoin="round" />
      <path d={JAR_CAP} stroke={GLASS_STROKE} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M15 34 V72" stroke={GLASS_STROKE} strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** A jar outline (or a piece of one) painted with a sand texture. */
function SandPath({ d = JAR_BODY.replace("V3", "V2"), w = 90, width = 9 }) {
  const id = `sand${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg width={w} height={jarH(w)} viewBox="0 0 90 110" fill="none" overflow="visible" aria-hidden="true">
      <defs>
        <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#5e4e36" />
          <circle cx="1.5" cy="1.5" r="1" fill="#b8996a" />
          <rect x="3.4" y="3.4" width="1.6" height="1.6" fill={SAND_TEXT} />
          <circle cx="4.6" cy="1.2" r=".7" fill="#8f7550" />
          <rect x=".6" y="4" width="1.3" height="1.3" fill="#a3865a" />
        </pattern>
      </defs>
      <path d={d} stroke={`url(#${id})`} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function GlassPath({ d, w = 90 }) {
  return (
    <svg width={w} height={jarH(w)} viewBox="0 0 90 110" fill="none" overflow="visible" aria-hidden="true">
      <path d={d} stroke={GLASS_STROKE} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function JarFill() {
  return (
    <svg width="90" height="110" viewBox="0 0 90 110" aria-hidden="true">
      <path d={JAR_BODY} fill={GLASS_FILL} />
    </svg>
  );
}

const BALLS = {
  amber: ["#ffe08a", "#f5b031", "#c97f0e", "245 176 49"],
  teal: ["#a6f0e4", "#3fc8b5", "#1f8a7c", "63 200 181"],
  violet: ["#ddd0ff", "#a78bfa", "#6d4fd6", "167 139 250"],
};

function Ball({ size = 18, color = "amber", className = "", style }) {
  const [hi, mid, lo, glow] = BALLS[color];
  return (
    <div
      className={`rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 35% 32%, ${hi}, ${mid} 55%, ${lo})`,
        boxShadow: `0 0 ${size * 0.7}px rgb(${glow} / 0.45)`,
        ...style,
      }}
    />
  );
}

/** Ball dropping into place, centred on (cx, cy). */
function DropBall({ cx, cy, at, size = 18, from = -90, color }) {
  return (
    <At x={cx - size / 2} y={cy - size / 2}>
      <Ball
        size={size}
        color={color}
        style={{ "--from": `${from}px`, ...play(step("short-dropin", at, 750, "both", "cubic-bezier(.35,0,.6,1)")) }}
      />
    </At>
  );
}

/** Ball travelling along an SVG path in stage coordinates (CSS motion path). */
function PathBall({ d, at, dur, size = 18, color, appear = at - 300, extra }) {
  return (
    <Ball
      size={size}
      color={color}
      className="absolute top-0 left-0"
      style={{
        offsetPath: `path("${d}")`,
        offsetRotate: "0deg",
        offsetAnchor: "center",
        offsetDistance: "100%",
        ...play(step("short-in", appear, 300), step("short-path", at, dur, "both", "linear"), extra),
      }}
    />
  );
}

/** The line a ball leaves behind, drawn in sync with PathBall. */
function Trail({ d, at, dur, color = "rgb(230 233 240 / 0.25)", width = 1.5 }) {
  return (
    <svg className="absolute inset-0" width={STAGE_W} height={STAGE_H} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} fill="none" aria-hidden="true">
      <path
        d={d}
        pathLength="1"
        strokeDasharray="1"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        style={play(step("short-draw", at, dur, "both", "linear"))}
      />
    </svg>
  );
}

function Tick({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

/** Sand grains sampled along the jar outline, each flying in from somewhere off to the side. */
const GRAINS = (() => {
  const rand = rng(7);
  const segs = OUTLINE.slice(1).map(([x, y], i) => {
    const [px, py] = OUTLINE[i];
    return { px, py, x, y, len: Math.hypot(x - px, y - py) };
  });
  const total = segs.reduce((sum, s) => sum + s.len, 0);
  const n = 96;
  return Array.from({ length: n }, (_, i) => {
    let t = ((i + 0.5) / n) * total;
    const seg = segs.find((s) => (t -= s.len) <= 0) ?? segs.at(-1);
    const k = 1 + t / seg.len;
    return {
      x: seg.px + (seg.x - seg.px) * k + (rand() - 0.5) * 6,
      y: seg.py + (seg.y - seg.py) * k + (rand() - 0.5) * 6,
      dx: `${Math.round((rand() - 0.5) * 320)}px`,
      dy: `${Math.round(-60 - rand() * 260)}px`,
      delay: rand(),
      square: i % 3 !== 0, // 2,000 circles : 4,000 squares
      tone: rand() > 0.5 ? SAND_TEXT : "#a88b5c",
    };
  });
})();

function FlyingGrains({ at, spread }) {
  return GRAINS.map((g, i) => (
    <span
      key={i}
      className={`absolute size-[3px] ${g.square ? "" : "rounded-full"}`}
      style={{
        left: g.x - 1.5,
        top: g.y - 1.5,
        background: g.tone,
        "--dx": g.dx,
        "--dy": g.dy,
        ...play(step("short-fly", at + g.delay * spread, 700)),
      }}
    />
  ));
}

/** Pulsing red question mark. */
function BigQuestion({ y, at, until, size = 54 }) {
  return (
    <At x={0} y={y} w={STAGE_W} className="text-center">
      <span
        className={`inline-block font-display font-bold text-danger ${until != null ? "opacity-0" : ""}`}
        style={{
          fontSize: size,
          lineHeight: 1,
          ...play(step("short-pop", at, 500), until != null && step("short-out", until, 300, "forwards")),
        }}
      >
        <span className="inline-block" style={{ animation: `short-pulse 1200ms ease-in-out ${ms(at + 500)} infinite` }}>
          ?
        </span>
      </span>
    </At>
  );
}

function TwoTasks({ className = "" }) {
  return (
    <div className={className}>
      <p className="text-[10px] text-muted">AI has two tasks</p>
      <p className="mt-1.5 text-[12px] font-semibold text-fg">1. Build a jar from sand:</p>
      <p className="pl-4 text-[10px]" style={{ color: SAND_TEXT }}>
        2,000 circle grains + 4,000 square grains
      </p>
      <p className="mt-1 text-[12px] font-semibold text-fg">2. Put the ball inside</p>
    </div>
  );
}

/* ------------------------------------------------------------------- scenes */

/* 1. Hook — 4s */
function Hook({ text }) {
  return (
    <div className="absolute inset-x-6 top-[180px] text-center font-display text-[26px] leading-tight font-bold">
      <Show at={300} dur={700} className="text-fg">
        {text[0]}
      </Show>
      <Show at={1700} dur={600} className="mt-6 text-danger">
        {text[1]}
      </Show>
    </div>
  );
}

const JAR_X = 180;
const JAR_Y = 210;
const [REST_X, REST_Y] = ballRest(JAR_X, JAR_Y);

/* 2. The invisible hand — 9s */
function Hand({ text }) {
  const d = `M 34 300 C 64 250, 84 330, 112 282 S 152 232, 172 252 S 214 192, ${REST_X} 196 L ${REST_X} ${REST_Y}`;
  return (
    <>
      <Title>{text[0]}</Title>
      <At x={JAR_X} y={JAR_Y}>
        <Show at={400} name="short-pop" dur={500}>
          <GlassJar />
        </Show>
      </At>
      <Trail d={d} at={1400} dur={4600} />

      {/* The "hand": a glow that carries the ball, then lets go above the jar. */}
      <div
        className="absolute top-0 left-0 size-12 rounded-full opacity-0"
        style={{
          offsetPath: `path("${d}")`,
          offsetRotate: "0deg",
          offsetAnchor: "center",
          offsetDistance: "100%",
          background: "radial-gradient(circle, rgb(125 182 238 / 0.4), rgb(125 182 238 / 0.08) 55%, transparent 70%)",
          ...play(step("short-in", 900, 400), step("short-path", 1400, 4600, "both", "linear"), step("short-out", 5300, 400, "forwards")),
        }}
      >
        {[[6, 10], [36, 8], [40, 34], [8, 36]].map(([x, y], i) => (
          <span
            key={i}
            className="absolute size-[3px] rounded-full bg-fg"
            style={{ left: x, top: y, animation: `short-blink 900ms ease-in-out ${i * 220}ms infinite` }}
          />
        ))}
      </div>
      <PathBall d={d} at={1400} dur={4600} appear={900} />

      <Show at={1100} until={3200} className="absolute top-[326px] left-[14px] font-mono text-[10px]" style={{ color: GLASS_STROKE }}>
        ↑ {text[1]}
      </Show>
    </>
  );
}

/* 3. Unpredictable paths — 11s */
function Paths({ text }) {
  const routes = [
    {
      color: "amber",
      stroke: "rgb(245 176 49 / 0.6)",
      d: `M 20 262 C 60 200, 100 300, 140 240 S 196 196, ${REST_X - 12} 204 L ${REST_X - 12} ${REST_Y}`,
      at: 700,
      dur: 3000,
    },
    {
      // The big detour: it "hallucinates" on the way.
      color: "teal",
      stroke: "rgb(63 200 181 / 0.6)",
      d: `M 20 300 C 30 130, 120 110, 150 170 C 180 240, 50 330, 100 372 C 150 410, 196 150, ${REST_X} 200 L ${REST_X} ${REST_Y}`,
      at: 3900,
      dur: 3700,
      extra: `short-blink 220ms linear ${ms(4900)} 8`,
    },
    {
      color: "violet",
      stroke: "rgb(167 139 250 / 0.6)",
      d: `M 20 218 Q 110 150, 160 240 T ${REST_X + 12} 202 L ${REST_X + 12} ${REST_Y}`,
      at: 7800,
      dur: 2400,
    },
  ];
  return (
    <>
      <Title until={3600}>{text[0]}</Title>
      <Title at={3800} until={7600}>
        {text[1]}
      </Title>
      <Title at={7800}>{text[2]}</Title>

      <At x={JAR_X} y={JAR_Y}>
        <Show at={200}>
          <GlassJar />
        </Show>
      </At>
      {routes.map((r) => (
        <Trail key={r.color} d={r.d} at={r.at} dur={r.dur} color={r.stroke} />
      ))}
      {routes.map((r) => (
        <PathBall key={r.color} d={r.d} at={r.at} dur={r.dur} color={r.color} size={16} extra={r.extra} />
      ))}
      <Show at={4500} until={7000} className="absolute top-[118px] left-[150px] font-mono text-[10px] text-[#3fc8b5]">
        hallucinating…
      </Show>
    </>
  );
}

/* 4. The result — 7s */
function Result({ text }) {
  const [, label, ...checks] = text;
  const [cx, cy] = ballRest(89, 262, 110);
  return (
    <>
      <Title>{text[0]}</Title>
      <At x={28} y={108} w={232}>
        <Show at={700} className="text-[11px] text-muted">
          {label}
        </Show>
        {checks.map((c, i) => (
          <Show key={c} at={1300 + i * 1000} className="mt-2.5 flex items-center gap-2.5 text-[13px] font-semibold text-fg">
            <Tick className="size-3.5 text-accent" />
            {c}
          </Show>
        ))}
      </At>
      <At x={89} y={262}>
        <GlassJar w={110} />
      </At>
      <At x={cx - 11} y={cy - 11}>
        <Ball size={22} />
      </At>
    </>
  );
}

/* 5. Summary — 4s */
function Summary({ text }) {
  return (
    <div className="absolute inset-x-6 top-[200px] text-center">
      <Show at={250} dur={600} className="font-display text-[24px] leading-tight font-bold text-balance text-fg">
        {text[0]}
      </Show>
      <Show at={1300} className="mt-3 text-[13px] text-fg-2">
        {text[1]}
      </Show>
    </div>
  );
}

/* 6. The sand jar — 17s */
function Sand({ text }) {
  const x = 99;
  const y = 340;
  const [cx, cy] = ballRest(x, y);
  return (
    <>
      <Title size={14} until={5600}>
        {text[0]}
      </Title>
      <Title size={14} at={5800} until={11000}>
        {text[1]}
      </Title>
      <Title size={14} at={11200}>
        {text[2]}
      </Title>

      <At x={22} y={102} w={244}>
        <Show at={600}>
          <TwoTasks />
        </Show>
      </At>

      <At x={22} y={196} w={244} className="space-y-3">
        <Show at={7000} className="flex gap-2">
          <Tick className="mt-0.5 size-3.5 shrink-0 text-accent" />
          <div>
            <p className="text-[12px] font-semibold text-fg">Ball is in the jar</p>
            <p className="text-[10px] text-accent">easy to check, everyone does it</p>
          </div>
        </Show>
        <Show at={9000} className="flex gap-2">
          <span className="w-3.5 shrink-0 text-center text-[13px] leading-tight font-bold text-danger">?</span>
          <div>
            <p className="text-[12px] font-semibold text-fg">Is the jar right?</p>
            <p className="text-[10px] text-danger/80">2,000 circles? 4,000 squares? Strong enough?</p>
            <p className="text-[10px] text-danger">hard to check, nobody does it</p>
          </div>
        </Show>
      </At>

      <At x={x} y={y} w={90} h={110}>
        <FlyingGrains at={900} spread={2700} />
        <Show at={3700} dur={900} className="absolute inset-0">
          <SandPath />
        </Show>
      </At>
      <DropBall cx={cx} cy={cy} at={5000} />
      <BigQuestion y={358} at={10000} />
    </>
  );
}

/* 7. The glass window — 11s */
function GlassWindow({ text }) {
  const x = 99;
  const y = 292;
  const [cx, cy] = ballRest(x, y);
  const rand = rng(3);
  const removed = Array.from({ length: 9 }, () => ({
    x: 81 + rand() * 6,
    y: 46 + rand() * 26,
    dx: `${Math.round(30 + rand() * 70)}px`,
    dy: `${Math.round(-70 + rand() * 90)}px`,
  }));
  const shards = Array.from({ length: 6 }, (_, i) => ({
    y: 48 + i * 4,
    dx: `${Math.round(40 + rand() * 80)}px`,
    dy: `${Math.round(-40 + rand() * 120)}px`,
    r: `${Math.round(rand() * 360)}deg`,
  }));
  const cracks = ["M84 44 L76 52 L80 58 L70 66", "M84 74 L74 82 L78 90 L66 104", "M6 50 L14 58 L10 64 L16 72", "M40 106 L46 96 L42 90"];

  // The jar is drawn as two clipped halves so it can break apart.
  const half = (side) => (
    <div
      className="absolute inset-0 opacity-0"
      style={{
        clipPath: side === "left" ? "inset(-10px 50% -10px -10px)" : "inset(-10px -10px -10px 50%)",
        "--fx": side === "left" ? "-36px" : "40px",
        "--fr": side === "left" ? "-38deg" : "34deg",
        ...play(step("short-fall", 6400, 1100, "both", "cubic-bezier(.5,0,.8,.4)")),
      }}
    >
      <SandPath />
      {/* The window: wall grains removed, then a glass pane fitted. */}
      <Show at={3400} dur={200} className="absolute top-[44px] left-[79px] h-[30px] w-[11px] bg-bg" />
      <Show
        at={4300}
        name="short-pop"
        className="absolute top-[46px] left-[80px] h-[26px] w-[9px] rounded-[2px] border"
        style={{ borderColor: GLASS_STROKE, background: "rgb(125 182 238 / 0.35)" }}
      />
      <svg width="90" height="110" viewBox="0 0 90 110" fill="none" className="absolute inset-0" overflow="visible" aria-hidden="true">
        {cracks.map((c, i) => (
          <path
            key={c}
            d={c}
            pathLength="1"
            strokeDasharray="1"
            stroke="#0e1116"
            strokeWidth="2.2"
            strokeLinejoin="round"
            style={play(step("short-draw", 5100 + i * 250, 500, "both", "linear"))}
          />
        ))}
      </svg>
    </div>
  );

  return (
    <>
      <Title size={14} until={3000}>
        {text[0]}
      </Title>
      <Title size={14} at={3200} until={6000}>
        {text[1]}
      </Title>
      <Title size={14} at={6200}>
        {text[2]}
      </Title>

      <At x={22} y={94} w={244}>
        <Show at={0}>
          <TwoTasks className="opacity-60" />
        </Show>
        <Show at={600} className="mt-3.5 rounded-lg bg-surface-2 px-3 py-2">
          <p className="text-[10px] text-muted">New request:</p>
          <p className="text-[12px] font-semibold text-fg">Add a glass window to see inside better</p>
        </Show>
      </At>

      <At x={x} y={y} w={90} h={110} style={{ animation: `short-shake 110ms linear ${ms(5700)} 6` }}>
        {half("left")}
        {half("right")}
        {removed.map((g, i) => (
          <span
            key={i}
            className="absolute size-[3px] opacity-0"
            style={{ left: g.x, top: g.y, background: SAND_TEXT, "--dx": g.dx, "--dy": g.dy, ...play(step("short-flyout", 3400 + i * 40, 700)) }}
          />
        ))}
        {shards.map((s, i) => (
          <span
            key={i}
            className="absolute size-[5px] opacity-0"
            style={{
              left: 82,
              top: s.y,
              background: GLASS_STROKE,
              clipPath: "polygon(50% 0, 100% 100%, 0 80%)",
              "--dx": s.dx,
              "--dy": s.dy,
              "--r": s.r,
              ...play(step("short-flyout", 6400, 900, "forwards")),
            }}
          />
        ))}
      </At>
      <At x={cx - 9} y={cy - 9}>
        <Ball className="opacity-0" style={{ "--fx": "46px", "--fr": "0deg", ...play(step("short-fall", 6550, 900, "both", "cubic-bezier(.5,0,.8,.4)")) }} />
      </At>

      <At x={0} y={318} w={STAGE_W} className="text-center">
        <Show at={8300} name="short-pop" dur={600} className="font-display text-[42px] leading-none font-bold text-fg">
          {text[3]}
        </Show>
        <Show at={9000} className="mt-2 text-[11px] text-muted">
          {text[4]}
        </Show>
      </At>
    </>
  );
}

/* 8. The rule — 11s */
function Rule({ text }) {
  const [cx, cy] = ballRest(184, 250, 80);
  return (
    <>
      <Title size={17} top={40}>
        {text[0]}
      </Title>
      <Show at={1500} className="absolute inset-x-6 top-[96px] text-center text-[13px] font-semibold text-balance text-accent">
        {text[1]}
      </Show>

      <At x={24} y={250}>
        <Show at={2300}>
          <SandPath w={80} />
        </Show>
      </At>
      <Show at={2700} className="absolute top-[352px] left-[4px] w-[120px] text-center text-[9px]" style={{ color: SAND_TEXT }}>
        hard: unclear, unverified
      </Show>

      <Show at={3800} className="absolute top-[280px] left-[112px] w-[64px] text-center font-mono text-[9px] text-muted">
        simplify
      </Show>
      <svg className="absolute top-[292px] left-[112px]" width="64" height="20" viewBox="0 0 64 20" fill="none" aria-hidden="true">
        <path
          d="M2 10 H58 M51 4 L58 10 L51 16"
          pathLength="1"
          strokeDasharray="1"
          stroke="#a3abb8"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={play(step("short-draw", 3400, 700, "both", "linear"))}
        />
      </svg>

      <At x={184} y={250}>
        <Show at={4500} name="short-pop" dur={500}>
          <GlassJar w={80} />
        </Show>
      </At>
      <Show at={5000} className="absolute top-[352px] left-[164px] w-[120px] text-center text-[9px]" style={{ color: GLASS_STROKE }}>
        easy: clear, checkable
      </Show>
      <DropBall cx={cx} cy={cy} at={6000} size={16} />
      <Show at={7200} name="short-pop" className="absolute top-[226px] left-[198px] flex items-center gap-1 text-[11px] font-semibold text-accent">
        <Tick className="size-3" /> verified
      </Show>
    </>
  );
}

/* 9. Break it down, build it up — 17s */
const SPLIT = [
  { key: "neck", sx: "0px", sy: "-34px", tick: [66, -8] },
  { key: "left", sx: "-48px", sy: "4px", tick: [-22, 50] },
  { key: "right", sx: "48px", sy: "4px", tick: [96, 50] },
  { key: "bottom", sx: "0px", sy: "34px", tick: [37, 116] },
];

function Rebuild({ text }) {
  const x = 99;
  const y = 200;
  const [cx, cy] = ballRest(x, y);
  return (
    <>
      <Title size={18} until={5000}>
        {text[0]}
      </Title>
      <Title size={15} at={5200} until={10400}>
        {text[1]}
      </Title>
      <Show at={5700} until={10400} className="absolute inset-x-6 top-[84px] text-center text-[11px] text-fg-2">
        {text[2]}
      </Show>
      <Title size={15} at={10600}>
        {text[3]}
      </Title>

      {/* Glass body fill once the pieces are rebuilt. */}
      <At x={x} y={y}>
        <Show at={11500} dur={600}>
          <JarFill />
        </Show>
      </At>

      <At x={x} y={y} w={90} h={110} style={{ animation: `short-shake ${ms(160)} linear ${ms(600)} 25` }}>
        {SPLIT.map((p, i) => (
          <div
            key={p.key}
            className="absolute inset-0"
            style={{
              "--sx": p.sx,
              "--sy": p.sy,
              ...play(step("short-split", 5400, 700, "forwards"), step("short-join", 10800, 700, "forwards")),
            }}
          >
            {/* Sand piece turns into glass once verified. */}
            <div className="absolute inset-0 opacity-0" style={play(step("short-out", 10600, 400))}>
              <SandPath d={PIECES[p.key]} />
            </div>
            <Show at={10600} dur={400} className="absolute inset-0">
              <GlassPath d={PIECES[p.key]} />
            </Show>
            <span
              className="absolute grid size-4 place-items-center rounded-full bg-accent text-accent-ink opacity-0"
              style={{
                left: p.tick[0],
                top: p.tick[1],
                ...play(step("short-pop", 6600 + i * 800, 400), step("short-out", 10400, 300, "forwards")),
              }}
            >
              <Tick className="size-2.5" />
            </span>
          </div>
        ))}
      </At>

      <BigQuestion y={228} at={600} until={5000} />
      <DropBall cx={cx} cy={cy} at={11900} />
      <Show at={12900} name="short-pop" className="absolute top-[184px] left-[196px] flex items-center gap-1 text-[11px] font-semibold text-accent">
        <Tick className="size-3" /> verified
      </Show>
      <Show at={14000} className="absolute inset-x-8 top-[440px] text-center text-[11px] leading-relaxed text-fg-2">
        {text[4]}
      </Show>
    </>
  );
}

export const SCENES = {
  hook: Hook,
  hand: Hand,
  paths: Paths,
  result: Result,
  summary: Summary,
  sand: Sand,
  window: GlassWindow,
  rule: Rule,
  rebuild: Rebuild,
};
