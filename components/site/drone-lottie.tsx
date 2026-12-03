/**
 * Small X-frame quadrotor with spinning rotors. Plain SVG + CSS (about 1 KB):
 * it replaced a Lottie player that downloaded a 1.2 MB WebAssembly engine to
 * draw a 46 px icon. Colours follow the light/dark theme. Still under reduced motion.
 */
const ROTORS = [
  { x: 30, y: 30, dir: 1, color: "var(--color-gate)" },
  { x: 90, y: 30, dir: -1, color: "var(--color-led)" },
  { x: 30, y: 90, dir: -1, color: "var(--color-led)" },
  { x: 90, y: 90, dir: 1, color: "var(--color-gate)" },
];

export function DronePropLottie({
  size = 44,
  label = "Quadrotor telemetry status",
  className = "",
}: {
  size?: number;
  label?: string;
  className?: string;
}) {
  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={`quad-spin shrink-0 text-fog ${className}`}
    >
      <g transform="rotate(45 60 60)" fill="currentColor">
        <rect x="16" y="57" width="88" height="6" rx="3" />
        <rect x="57" y="16" width="6" height="88" rx="3" />
        <rect x="49" y="49" width="22" height="22" rx="5" />
      </g>
      {ROTORS.map((r, i) => (
        <g key={i} transform={`translate(${r.x} ${r.y})`} opacity="0.95">
          <circle r="19" fill="none" strokeWidth="2" style={{ stroke: r.color }} />
          <g className={r.dir > 0 ? "quad-rotor" : "quad-rotor quad-rotor-ccw"} style={{ fill: r.color }}>
            <rect x="-17" y="-2.5" width="34" height="5" rx="2.5" />
            <rect x="-2.5" y="-17" width="5" height="34" rx="2.5" />
          </g>
        </g>
      ))}
    </svg>
  );
}
