// Server-safe dynamic flag (do NOT use in client components)
export function envFlag(name: string, fallback = false): boolean {
  const v = process.env[name];
  if (!v) return fallback;
  const normalized = v.toString().trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes" || normalized === "on";
}

// Client-safe helpers: use direct references so Next can inline at build time
function toBool(v: string | undefined, fallback = false): boolean {
  if (v == null) return fallback;
  const normalized = v.toString().trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes" || normalized === "on";
}

export const OAUTH_APPLE_ENABLED = toBool(process.env.NEXT_PUBLIC_OAUTH_APPLE_ENABLED);
export const OAUTH_GOOGLE_ENABLED = toBool(process.env.NEXT_PUBLIC_OAUTH_GOOGLE_ENABLED);
export const OAUTH_MICROSOFT_ENABLED = toBool(process.env.NEXT_PUBLIC_OAUTH_MICROSOFT_ENABLED);
