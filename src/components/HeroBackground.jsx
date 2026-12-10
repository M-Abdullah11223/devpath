// Bright glass-shard background. Plain CSS and SVG: works everywhere, costs almost nothing.
// Desktop and phones each get their own shard layout. Shards drift slowly on desktop only.

const GREEN = { from: "rgba(74,240,128,0.58)", to: "rgba(30,170,80,0.07)" };
const WHITE = { from: "rgba(235,255,240,0.26)", to: "rgba(95,230,140,0.04)" };

const DESKTOP = [
  { pos: { right: "-4%", top: "-6%" }, w: "46vw", h: "92vh", pts: "30,0 100,0 100,100 0,78", tone: GREEN, drift: "a", dur: 26, delay: 0, opacity: 1 },
  { pos: { right: "7%", top: "14%" }, w: "30vw", h: "68vh", pts: "45,0 100,18 78,100 0,64", tone: WHITE, drift: "b", dur: 32, delay: 6, opacity: 0.95 },
  { pos: { right: "-2%", bottom: "-6%" }, w: "36vw", h: "46vh", pts: "0,40 70,0 100,60 38,100", tone: GREEN, drift: "b", dur: 29, delay: 11, opacity: 0.9 },
  { pos: { left: "-7%", bottom: "-8%" }, w: "44vw", h: "58vh", pts: "0,22 100,0 72,100 0,100", tone: GREEN, drift: "a", dur: 34, delay: 3, opacity: 0.9 },
  { pos: { left: "4%", top: "7%" }, w: "16vw", h: "26vh", pts: "20,0 100,30 60,100 0,60", tone: WHITE, drift: "b", dur: 24, delay: 9, opacity: 0.7 },
  { pos: { left: "32%", top: "22%" }, w: "34vw", h: "58vh", pts: "10,0 100,30 80,100 0,70", tone: WHITE, drift: "a", dur: 38, delay: 15, opacity: 0.4 },
];

const PHONE = [
  { pos: { right: "-20vw", top: "-4vh" }, w: "82vw", h: "54vh", pts: "30,0 100,0 100,100 0,70", tone: GREEN, drift: "a", dur: 26, delay: 0, opacity: 1 },
  { pos: { right: "-8vw", top: "30vh" }, w: "56vw", h: "40vh", pts: "45,0 100,18 78,100 0,64", tone: WHITE, drift: "b", dur: 32, delay: 6, opacity: 0.95 },
  { pos: { left: "-24vw", bottom: "-6vh" }, w: "94vw", h: "52vh", pts: "0,22 100,0 72,100 0,100", tone: GREEN, drift: "a", dur: 34, delay: 3, opacity: 0.95 },
  { pos: { right: "-16vw", bottom: "4vh" }, w: "64vw", h: "32vh", pts: "0,40 70,0 100,60 38,100", tone: GREEN, drift: "b", dur: 29, delay: 11, opacity: 0.85 },
  { pos: { left: "-6vw", top: "16vh" }, w: "36vw", h: "20vh", pts: "20,0 100,30 60,100 0,60", tone: WHITE, drift: "b", dur: 24, delay: 9, opacity: 0.7 },
];

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

function Shards({ shards, prefix, className }) {
  return shards.map((shard, i) => (
    <svg
      key={`${prefix}${i}`}
      className={`shard drift-${shard.drift} ${className}`}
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
        <linearGradient id={`${prefix}${i}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shard.tone.from} />
          <stop offset="1" stopColor={shard.tone.to} />
        </linearGradient>
      </defs>
      <polygon
        points={shard.pts}
        fill={`url(#${prefix}${i})`}
        stroke="rgba(220,255,230,0.42)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
      />
      <polygon points={shard.pts.split(" ").slice(0, 3).join(" ")} fill="rgba(255,255,255,0.08)" />
    </svg>
  ));
}

export default function HeroBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Bright green glows: one set for desktop, one for phones */}
      <div
        className="absolute inset-0 max-lg:hidden"
        style={{
          background:
            "radial-gradient(ellipse 75% 60% at 85% 0%, rgba(46,230,110,0.55), transparent 60%), radial-gradient(ellipse 65% 55% at 0% 100%, rgba(46,230,110,0.42), transparent 60%), radial-gradient(ellipse 55% 45% at 50% 50%, rgba(95,230,140,0.12), transparent 70%)",
        }}
      />
      <div
        className="absolute inset-0 lg:hidden"
        style={{
          background:
            "radial-gradient(ellipse 110% 50% at 90% 0%, rgba(46,230,110,0.6), transparent 62%), radial-gradient(ellipse 120% 45% at 0% 100%, rgba(46,230,110,0.5), transparent 62%), radial-gradient(ellipse 90% 40% at 50% 55%, rgba(95,230,140,0.14), transparent 70%)",
        }}
      />

      {/* Glass shards */}
      <Shards shards={DESKTOP} prefix="shard-d-" className="max-lg:hidden" />
      <Shards shards={PHONE} prefix="shard-m-" className="lg:hidden" />

      {/* Dark edges and fine grain for depth */}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.45) 100%)" }}
      />
      <div className="absolute inset-0" style={{ opacity: 0.06, backgroundImage: GRAIN }} />
    </div>
  );
}
