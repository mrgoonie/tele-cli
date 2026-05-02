import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import * as dotenv from "dotenv";

export interface ResolvedToken {
  token: string;
  source: string;
}

const ENV_KEY = "TELEGRAM_BOT_TOKEN";

function loadEnvFiles(cwd: string): void {
  const candidates = [".env.local", ".env"];
  for (const name of candidates) {
    const p = path.join(cwd, name);
    if (fs.existsSync(p)) dotenv.config({ path: p, override: false });
  }
}

function userConfigPath(): string {
  if (process.platform === "win32") {
    const base = process.env.APPDATA ?? path.join(os.homedir(), "AppData", "Roaming");
    return path.join(base, "tele-cli", "config.json");
  }
  const xdg = process.env.XDG_CONFIG_HOME ?? path.join(os.homedir(), ".config");
  return path.join(xdg, "tele-cli", "config.json");
}

function readJson<T = unknown>(p: string): T | undefined {
  try {
    if (!fs.existsSync(p)) return undefined;
    return JSON.parse(fs.readFileSync(p, "utf8")) as T;
  } catch {
    return undefined;
  }
}

export function resolveToken(opts: { token?: string; cwd?: string } = {}): ResolvedToken {
  const cwd = opts.cwd ?? process.cwd();

  if (opts.token && opts.token.trim()) {
    return { token: opts.token.trim(), source: "flag" };
  }

  loadEnvFiles(cwd);
  if (process.env[ENV_KEY]) {
    return { token: process.env[ENV_KEY] as string, source: "env" };
  }

  const projectRc = readJson<{ token?: string }>(path.join(cwd, ".tele-clirc.json"));
  if (projectRc?.token) return { token: projectRc.token, source: "project-config" };

  const userCfg = readJson<{ token?: string }>(userConfigPath());
  if (userCfg?.token) return { token: userCfg.token, source: "user-config" };

  throw new Error(
    `Telegram bot token not found. Provide via --token, ${ENV_KEY} env, .env file, or ${userConfigPath()}`,
  );
}

export function saveUserToken(token: string): string {
  const p = userConfigPath();
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify({ token }, null, 2), { mode: 0o600 });
  return p;
}

export function redact(token: string): string {
  if (token.length < 8) return "***";
  return `${token.slice(0, 4)}…${token.slice(-4)}`;
}
