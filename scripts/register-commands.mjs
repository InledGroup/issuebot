#!/usr/bin/env node
/**
 * Registra los comandos de barra de IssueBot en Discord.
 *
 * Uso:
 *   DISCORD_BOT_TOKEN="..." node scripts/register-commands.mjs            # comandos globales
 *   DISCORD_BOT_TOKEN="..." node scripts/register-commands.mjs --guild=123 # solo en tu servidor
 *
 * Si no se pasa --guild, se usa la variable de entorno GUILD_ID.
 * El token también puede estar en .dev.vars (DISCORD_BOT_TOKEN=...).
 *
 * Se registran con default_member_permissions="0", de modo que CUALQUIER
 * miembro del servidor puede ver y usar los comandos, sin ser administrador.
 */
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DISCORD_API = "https://discord.com/api/v10";

function readDevVars() {
  try {
    const raw = readFileSync(resolve(__dirname, "..", ".dev.vars"), "utf8");
    const vars = {};
    for (const line of raw.split("\n")) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match) vars[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
    return vars;
  } catch {
    return {};
  }
}

const devVars = readDevVars();
const token = process.env.DISCORD_BOT_TOKEN || devVars.DISCORD_BOT_TOKEN;
if (!token) {
  console.error(
    "❌ Falta DISCORD_BOT_TOKEN. Expórtalo en el entorno o créalo en .dev.vars."
  );
  process.exit(1);
}

const guildArg = process.argv.find((arg) => arg.startsWith("--guild="));
const guildId =
  (guildArg ? guildArg.split("=")[1] : "") ||
  process.env.GUILD_ID ||
  devVars.GUILD_ID ||
  "";

const commands = JSON.parse(
  readFileSync(resolve(__dirname, "commands.json"), "utf8")
);

async function discord(path, init = {}) {
  const res = await fetch(`${DISCORD_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bot ${token}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  if (!res.ok) {
    throw new Error(`${res.status} ${await res.text()}`);
  }
  return res.json();
}

try {
  const me = await discord("/oauth2/applications/@me");
  const scope = guildId
    ? `/applications/${me.id}/guilds/${guildId}/commands`
    : `/applications/${me.id}/commands`;

  const created = await discord(scope, {
    method: "PUT",
    body: JSON.stringify(commands),
  });

  console.log(
    `✅ ${created.length} comandos registrados ${
      guildId ? `en el servidor ${guildId}` : "globalmente"
    } para ${me.name}:`
  );
  console.log("   " + created.map((c) => `/${c.name}`).join(", "));
  if (!guildId) {
    console.log(
      "\nℹ️  Los comandos globales pueden tardar hasta 1 hora en aparecer. Para que salgan al instante, registra en tu servidor con --guild=<ID>."
    );
  }
} catch (err) {
  console.error("❌ Error registrando comandos:", err.message);
  process.exit(1);
}
