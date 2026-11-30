import { useState } from "react";

// Colored initials tile used when a startup has no logo (or its logo fails
// to load), so a card never shows a broken image or an empty grey box.
const FALLBACK_COLORS = [
  "#4F46E5",
  "#059669",
  "#D97706",
  "#E11D48",
  "#475569",
  "#EA580C",
  "#7C3AED",
  "#0891B2",
];

function colorFor(name) {
  let hash = 0;
  for (const ch of name || "") hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return FALLBACK_COLORS[hash % FALLBACK_COLORS.length];
}

function initials(name) {
  const words = (name || "?").trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

// The database stores bare filenames like "logo_payflow.png", but the real
// files live in frontend/public/logos/ as .svg — so a bare filename is
// mapped to /logos/<name>.svg. Full URLs (http...) and absolute paths are
// used as-is, so logos uploaded elsewhere keep working.
function resolveLogoSrc(logoUrl) {
  if (!logoUrl) return null;
  if (/^https?:\/\//.test(logoUrl) || logoUrl.startsWith("/")) return logoUrl;
  return `/logos/${logoUrl.replace(/\.png$/i, ".svg")}`;
}

export default function StartupLogo({
  startup,
  imgClassName = "w-full h-full object-cover",
  textClassName = "text-xl font-bold",
}) {
  const [failed, setFailed] = useState(false);
  const src = resolveLogoSrc(startup?.logo_url);

  if (!src || failed) {
    const name = startup?.name || "?";
    return (
      <div
        className="w-full h-full flex items-center justify-center"
        style={{ backgroundColor: colorFor(name) }}
      >
        <span className={`${textClassName} text-white`}>{initials(name)}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={startup.name}
      className={imgClassName}
      onError={() => setFailed(true)}
    />
  );
}
