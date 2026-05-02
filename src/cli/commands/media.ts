import { Command } from "commander";
import { createClient } from "../../core/client";
import { sendPhoto, sendDocument, sendAudio, sendVideo } from "../../core/media";
import { emit, fail, getOutputCtx } from "../output";

type MediaKind = "photo" | "document" | "audio" | "video";

const SENDERS = {
  photo: sendPhoto,
  document: sendDocument,
  audio: sendAudio,
  video: sendVideo,
} as const;

function registerMedia(program: Command, kind: MediaKind, helpVerb: string): void {
  program
    .command(`send-${kind} <chat_id> <source>`)
    .description(`${helpVerb} (local path or URL)`)
    .option("-c, --caption <caption>", "Caption text")
    .option("--parse-mode <mode>", "Markdown | MarkdownV2 | HTML")
    .option("--silent", "Send silently")
    .action(async (chatId: string, source: string, opts) => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot } = createClient({ token: program.opts().token });
        const msg = await SENDERS[kind](bot, {
          chatId,
          source,
          caption: opts.caption,
          parseMode: opts.parseMode,
          silent: !!opts.silent,
        });
        emit(ctx, { ok: true, message: msg }, () => `Sent ${kind} → message_id=${msg.message_id}`);
      } catch (err) {
        fail(ctx, err);
      }
    });
}

export function registerMediaCommands(program: Command): void {
  registerMedia(program, "photo", "Send a photo");
  registerMedia(program, "document", "Send a document");
  registerMedia(program, "audio", "Send an audio file");
  registerMedia(program, "video", "Send a video");
}
