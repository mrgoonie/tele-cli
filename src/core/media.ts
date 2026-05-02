import * as fs from "node:fs";
import type TelegramBot from "node-telegram-bot-api";

export interface MediaParams {
  chatId: string | number;
  source: string; // local path or URL
  caption?: string;
  parseMode?: "Markdown" | "MarkdownV2" | "HTML";
  silent?: boolean;
}

function resolveSource(source: string): string | fs.ReadStream {
  if (/^https?:\/\//i.test(source)) return source;
  if (!fs.existsSync(source)) {
    throw new Error(`File not found: ${source}`);
  }
  return fs.createReadStream(source);
}

export async function sendPhoto(bot: TelegramBot, p: MediaParams) {
  return bot.sendPhoto(p.chatId, resolveSource(p.source), {
    caption: p.caption,
    parse_mode: p.parseMode,
    disable_notification: p.silent,
  });
}

export async function sendDocument(bot: TelegramBot, p: MediaParams) {
  return bot.sendDocument(p.chatId, resolveSource(p.source), {
    caption: p.caption,
    parse_mode: p.parseMode,
    disable_notification: p.silent,
  });
}

export async function sendAudio(bot: TelegramBot, p: MediaParams) {
  return bot.sendAudio(p.chatId, resolveSource(p.source), {
    caption: p.caption,
    parse_mode: p.parseMode,
    disable_notification: p.silent,
  });
}

export async function sendVideo(bot: TelegramBot, p: MediaParams) {
  return bot.sendVideo(p.chatId, resolveSource(p.source), {
    caption: p.caption,
    parse_mode: p.parseMode,
    disable_notification: p.silent,
  });
}
