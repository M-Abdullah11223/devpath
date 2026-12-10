// A calm glass-shard background. Plain CSS and SVG, so it works in every browser
// and costs almost nothing. The shards drift very slowly on desktop and stay still on phones.

const GREEN = { from: "rgba(95,208,122,0.34)", to: "rgba(46,158,79,0.03)" };
const WHITE = { from: "rgba(242,255,245,0.16)", to: "rgba(95,208,122,0.02)" };

const SHARDS = [
  { pos: { right: "-4%", top: "-6%" }, w: "46vw", h: "92vh", pts: "30,0 100,0 100,100 0,78", tone: GREEN, drift: "a", dur: 26, delay: 0, opacity: 1 },
  { pos: { right: "7%", top: "14%" }, w: "30vw", h: "68vh", pts: "45,0 100,18 78,100 0,64", tone: WHITE, drift: "b", dur: 32, delay: 6, opacity: 0.9 },
  { pos: { right: "-2%", bottom: "-6%" }, w: "36vw", h: "46vh", pts: "0,40 70,0 100,60 38,100", tone: GREEN, drift: "b", dur: 29, delay: 11, opacity: 0.85 },
  { pos: { left: "-7%", bottom: "-8%" }, w: "44vw", h: "58vh", pts: "0,22 100,0 72,100 0,100", tone: GREEN, drift: "a", dur: 34, delay: 3, opacity: 0.8 },
  { pos: { left: "4%", top: "7%" }, w: "16vw", h: "26vh", pts: "20,0 100,30 60,100 0,60", tone: WHITE, drift: "b", dur: 24, delay: 9, opacity: 0.6 },
  { pos: { left: "32%", top: "22%" }, w: "34vw", h: "58vh", pts: "10,0 100,30 80,100 0,70", tone: WHITE, drift: "a", dur: 38, delay: 15, opacity: 0.35 },
];

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

export default function HeroBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Soft green glows */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 85% 0%, rgba(46,158,79,0.38), transparent 60%), radial-gradient(ellipse 60% 50% at 0% 100%, rgba(46,158,79,0.26), transparent 60%), radial-gradient(ellipse 50% 40% at 50% 50%, rgba(95,208,122,0.07), transparent 70%)",
        }}
      />

      {/* Glass shards */}
      {SHARDS.map((shard, i) => (
        <svg
          key={i}
          className={`shard drift-${shard.drift}`}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            ...shard.pos,
            width: shard.w,
            height: shard.h,
            opacity: shard.opacity,
            animationDuration: `${shard.dur}s`,
            animationDelay: `-${shard.delay}s`,
          }}
        >
          <defs>
            <linearGradient id={`shard-gradient-${i}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={shard.tone.from} />
              <stop offset="1" stopColor={shard.tone.to} />
            </linearGradient>
          </defs>
          <polygon
            points={shard.pts}
            fill={`url(#shard-gradient-${i})`}
            stroke="rgba(242,255,245,0.24)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
          <polygon points={shard.pts.split(" ").slice(0, 3).join(" ")} fill="rgba(255,255,255,0.05)" />
        </svg>
      ))}

      {/* Dark edges and fine grain so everything feels deeper */}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.55) 100%)" }}
      />
      <div className="absolute inset-0" style={{ opacity: 0.07, backgroundImage: GRAIN }} />
    </div>
  );
}
