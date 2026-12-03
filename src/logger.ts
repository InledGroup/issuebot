import { Env, LogEntry } from "./types";

/**
 * Logging a consola de Cloudflare Workers (visible con `wrangler tail`).
 * No se guarda nada en memoria ni se expone por HTTP.
 */
export async function logEvent(
  _env: Env,
  entry: Omit<LogEntry, "id" | "timestamp">
): Promise<void> {
  try {
    console.log(`[IssueBot] [${entry.level}] [${entry.event}] ${entry.message}`, {
      user: entry.user,
      org: entry.org,
      details: entry.details,
    });
  } catch (err) {
    console.error("Error logging event:", err);
  }
}
