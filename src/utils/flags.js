export function countryCodeToFlagEmoji(code) {
  if (!code) return "🏳️";
  const cc = String(code).trim().toUpperCase();
  if (cc.length !== 2) return "🏳️";
  const A = 0x1f1e6;
  const base = "A".charCodeAt(0);
  return [...cc].map((c) => String.fromCodePoint(A + (c.charCodeAt(0) - base))).join("");
}