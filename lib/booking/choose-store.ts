export type StoreChoice = "sheet" | "memory" | "unavailable";

/**
 * Sheet when configured. Without it, local dev and preview deploys use memory,
 * but the production site refuses bookings rather than "saving" them where the studio never sees them.
 */
export function chooseStore({ configured, vercelEnv }: { configured: boolean; vercelEnv: string | undefined }): StoreChoice {
  if (configured) return "sheet";
  return vercelEnv === "production" ? "unavailable" : "memory";
}
