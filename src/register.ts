import commands from "../scripts/commands.json";
import type { Env } from "./types";

const DISCORD_API = "https://discord.com/api/v10";

/**
 * Registra los comandos globales sin default_member_permissions (null), de modo
 * que cualquier miembro del servidor puede usarlos sin ser administrador.
 *
 * Se ejecuta desde el cron del Worker (o desde scripts/register-commands.mjs
 * en local). El token nunca sale del servidor.
 */
export async function registerCommands(env: Env): Promise<{ id: string; name: string; count: number }> {
  const headers = {
    Authorization: `Bot ${env.DISCORD_BOT_TOKEN}`,
    "Content-Type": "application/json",
  };

  const meRes = await fetch(`${DISCORD_API}/oauth2/applications/@me`, { headers });
  if (!meRes.ok) {
    throw new Error(`No se pudo leer la aplicación de Discord: ${meRes.status} ${await meRes.text()}`);
  }
  const me = (await meRes.json()) as { id: string; name: string };

  const res = await fetch(`${DISCORD_API}/applications/${me.id}/commands`, {
    method: "PUT",
    headers,
    body: JSON.stringify(commands),
  });
  if (!res.ok) {
    throw new Error(`No se pudieron registrar los comandos: ${res.status} ${await res.text()}`);
  }

  const created = (await res.json()) as Array<{ name: string }>;
  return { id: me.id, name: me.name, count: created.length };
}
