type MissionPatchProps = {
  slug: string;
  codename: string;
  year: string;
  type: string;
  size?: number;
  className?: string;
};

function hashSlug(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const ACCENTS: Record<string, { primary: string; secondary: string }> = {
  Competition: { primary: "#ff6b2c", secondary: "#6fd3c1" },
  "Internal Research": { primary: "#9fb3c8", secondary: "#ff6b2c" },
  "Internal Infrastructure": { primary: "#6fd3c1", secondary: "#9fb3c8" },
  "Internal Development": { primary: "#ffb347", secondary: "#ff6b2c" },
  Workshop: { primary: "#ffa070", secondary: "#6fd3c1" },
};

/**
 * Deterministic SVG mission patch generated from a project's codename, slug, type and year.
 */
export function MissionPatch({
  slug,
  codename,
  year,
  type,
  size = 128,
  className = "",
}: MissionPatchProps) {
  const seed = hashSlug(slug);
  const { primary, secondary } = ACCENTS[type] ?? { primary: "#ff6b2c", secondary: "#6fd3c1" };
  const shapeVariant = seed % 3; // 0: hex shield, 1: octagon, 2: circular mission crest
  const motif = slug.includes("swarm")
    ? "swarm"
    : slug.includes("chip")
      ? "chip"
      : slug.includes("aerothon") || slug.includes("isdc")
        ? "sortie"
        : slug.includes("bank") || slug.includes("testbench")
          ? "rig"
          : "quad";

  const yearLabel = year === "Ongoing" ? "ACTIVE" : year;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      role="img"
      aria-label={`${codename} ${year} mission patch`}
      className={`shrink-0 select-none ${className}`}
    >
      <defs>
        <linearGradient id={`bg-${slug}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1a1e24" />
          <stop offset="100%" stopColor="#13161b" />
        </linearGradient>
      </defs>

      {/* Outer patch silhouette + stitched rim */}
      {shapeVariant === 0 && (
        <>
          <polygon
            points="80,6 146,38 146,114 80,154 14,114 14,38"
            fill={`url(#bg-${slug})`}
            stroke={primary}
            strokeWidth="3"
          />
          <polygon
            points="80,13 139,42 139,110 80,146 21,110 21,42"
            fill="none"
            stroke="#e9ecef"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        </>
      )}
      {shapeVariant === 1 && (
        <>
          <polygon
            points="50,8 110,8 152,50 152,110 110,152 50,152 8,110 8,50"
            fill={`url(#bg-${slug})`}
            stroke={primary}
            strokeWidth="3"
          />
          <polygon
            points="53,15 107,15 145,53 145,107 107,145 53,145 15,107 15,53"
            fill="none"
            stroke="#e9ecef"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        </>
      )}
      {shapeVariant === 2 && (
        <>
          <circle cx="80" cy="80" r="73" fill={`url(#bg-${slug})`} stroke={primary} strokeWidth="3" />
          <circle
            cx="80"
            cy="80"
            r="66"
            fill="none"
            stroke="#e9ecef"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        </>
      )}

      {/* Subtle telemetry reticle */}
      <circle cx="80" cy="78" r="36" fill="none" stroke="#2b313a" strokeWidth="1.2" />
      <line x1="36" y1="78" x2="124" y2="78" stroke="#2b313a" strokeWidth="1" />
      <line x1="80" y1="36" x2="80" y2="116" stroke="#2b313a" strokeWidth="1" />

      {/* Centerpiece emblem */}
      {motif === "sortie" && (
        <g>
          <polygon points="80,44 96,86 80,78 64,86" fill={primary} />
          <polygon points="80,52 114,78 80,72 46,78" fill={secondary} fillOpacity="0.85" />
          <circle cx="80" cy="44" r="3" fill="#e9ecef" />
        </g>
      )}
      {motif === "swarm" && (
        <g stroke={secondary} strokeWidth="1.6">
          <line x1="80" y1="52" x2="56" y2="78" />
          <line x1="80" y1="52" x2="104" y2="78" />
          <line x1="56" y1="78" x2="80" y2="96" />
          <line x1="104" y1="78" x2="80" y2="96" />
          <line x1="56" y1="78" x2="104" y2="78" />
          {[
            [80, 52],
            [56, 78],
            [104, 78],
            [80, 96],
            [80, 75],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx === 4 ? 5 : 4}
              fill={idx % 2 === 0 ? primary : secondary}
              stroke="#13161b"
              strokeWidth="1.5"
            />
          ))}
        </g>
      )}
      {motif === "chip" && (
        <g>
          <rect x="64" y="62" width="32" height="32" rx="4" fill="#20252c" stroke={primary} strokeWidth="2" />
          <rect x="72" y="70" width="16" height="16" rx="2" fill={secondary} />
          {[68, 80, 92].map((p) => (
            <g key={p} stroke="#e9ecef" strokeWidth="2">
              <line x1={p} y1="54" x2={p} y2="62" />
              <line x1={p} y1="94" x2={p} y2="102" />
              <line x1="56" y1={p - 2} x2="64" y2={p - 2} />
              <line x1="96" y1={p - 2} x2="104" y2={p - 2} />
            </g>
          ))}
        </g>
      )}
      {motif === "rig" && (
        <g>
          <circle cx="80" cy="78" r="22" fill="none" stroke={primary} strokeWidth="2.2" strokeDasharray="8 4" />
          <circle cx="80" cy="78" r="10" fill="none" stroke={secondary} strokeWidth="2" />
          <circle cx="80" cy="78" r="3.5" fill="#e9ecef" />
          <line x1="52" y1="78" x2="64" y2="78" stroke={primary} strokeWidth="2" />
          <line x1="96" y1="78" x2="108" y2="78" stroke={primary} strokeWidth="2" />
        </g>
      )}
      {motif === "quad" && (
        <g>
          <line x1="60" y1="58" x2="100" y2="98" stroke="#e9ecef" strokeWidth="3" strokeLinecap="round" />
          <line x1="100" y1="58" x2="60" y2="98" stroke="#e9ecef" strokeWidth="3" strokeLinecap="round" />
          {[
            [60, 58],
            [100, 58],
            [60, 98],
            [100, 98],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="9"
              fill="#13161b"
              stroke={idx % 2 === 0 ? primary : secondary}
              strokeWidth="2.2"
            />
          ))}
          <rect x="74" y="72" width="12" height="12" rx="2" fill={primary} />
        </g>
      )}

      {/* Top identifier */}
      <text
        x="80"
        y="32"
        textAnchor="middle"
        fill="#8f99a6"
        fontSize="8.5"
        fontWeight="600"
        letterSpacing="2.2"
        style={{ fontFamily: "var(--font-plex-mono), ui-monospace, monospace" }}
      >
        AEOLUS BPHC
      </text>

      {/* Bottom codename ribbon */}
      <rect x="26" y="112" width="108" height="17" rx="3" fill="#13161b" stroke={primary} strokeWidth="1.2" />
      <text
        x="80"
        y="123.5"
        textAnchor="middle"
        fill="#e9ecef"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="1.3"
        style={{ fontFamily: "var(--font-plex-mono), ui-monospace, monospace" }}
      >
        {codename}
      </text>

      {/* Year stamp */}
      <text
        x="80"
        y="141"
        textAnchor="middle"
        fill={secondary}
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="1.8"
        style={{ fontFamily: "var(--font-plex-mono), ui-monospace, monospace" }}
      >
        {yearLabel}
      </text>
    </svg>
  );
}
