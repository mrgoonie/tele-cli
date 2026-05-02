import TelegramBot from "node-telegram-bot-api";
import { resolveToken, type ResolvedToken } from "../config";

export interface ClientOptions {
  token?: string;
  polling?: boolean;
}

export interface BotClient {
  bot: TelegramBot;
  resolved: ResolvedToken;
}

export function createClient(opts: ClientOptions = {}): BotClient {
  const resolved = resolveToken({ token: opts.token });
  const bot = new TelegramBot(resolved.token, { polling: opts.polling ?? false });
  return { bot, resolved };
}
