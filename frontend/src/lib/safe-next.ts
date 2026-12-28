/** Only same-site paths are allowed as a post sign in destination, so the sign in page cannot be
 * used to send someone to another site. */
export function safeNext(raw: string | null | undefined, fallback = "/dashboard"): string {
  if (!raw) return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//")) return fallback;
  if (raw.includes("\\") || /[\u0000-\u001f]/.test(raw)) return fallback;
  return raw;
}
