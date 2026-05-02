import { Command } from "commander";
import { createClient } from "../../core/client";
import {
  sendText,
  editText,
  deleteMessage,
  forwardMessage,
  type ParseMode,
} from "../../core/messages";
import { emit, fail, getOutputCtx } from "../output";

const PARSE_MODES: ReadonlyArray<ParseMode> = ["Markdown", "MarkdownV2", "HTML"];

function parseModeOf(value?: string): ParseMode | undefined {
  if (!value) return undefined;
  if (!PARSE_MODES.includes(value as ParseMode)) {
    throw new Error(`Invalid --parse-mode: ${value}. Use one of: ${PARSE_MODES.join(", ")}`);
  }
  return value as ParseMode;
}

export function registerMessageCommands(program: Command): void {
  program
    .command("send <chat_id> <text>")
    .description("Send a text message")
    .option("--parse-mode <mode>", "Markdown | MarkdownV2 | HTML")
    .option("--reply-to <message_id>", "Reply to this message id", parseInt)
    .option("--silent", "Send silently (no notification)")
    .option("--no-preview", "Disable web page preview")
    .action(async (chatId: string, text: string, opts) => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot } = createClient({ token: program.opts().token });
        const msg = await sendText(bot, {
          chatId,
          text,
          parseMode: parseModeOf(opts.parseMode),
          replyToMessageId: opts.replyTo,
          silent: !!opts.silent,
          disableWebPagePreview: opts.preview === false,
        });
        emit(ctx, { ok: true, message: msg }, () => `Sent message_id=${msg.message_id}`);
      } catch (err) {
        fail(ctx, err);
      }
    });

  program
    .command("edit <chat_id> <message_id> <text>")
    .description("Edit a previously sent text message")
    .option("--parse-mode <mode>", "Markdown | MarkdownV2 | HTML")
    .action(async (chatId: string, messageId: string, text: string, opts) => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot } = createClient({ token: program.opts().token });
        const res = await editText(bot, {
          chatId,
          messageId: Number(messageId),
          text,
          parseMode: parseModeOf(opts.parseMode),
        });
        emit(ctx, { ok: true, result: res }, () => `Edited message_id=${messageId}`);
      } catch (err) {
        fail(ctx, err);
      }
    });

  program
    .command("delete <chat_id> <message_id>")
    .description("Delete a message")
    .action(async (chatId: string, messageId: string) => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot } = createClient({ token: program.opts().token });
        const ok = await deleteMessage(bot, { chatId, messageId: Number(messageId) });
        emit(ctx, { ok }, () => (ok ? `Deleted ${messageId}` : `Failed to delete ${messageId}`));
      } catch (err) {
        fail(ctx, err);
      }
    });

  program
    .command("forward <from_chat_id> <to_chat_id> <message_id>")
    .description("Forward a message")
    .action(async (fromChatId: string, toChatId: string, messageId: string) => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot } = createClient({ token: program.opts().token });
        const msg = await forwardMessage(bot, {
          fromChatId,
          toChatId,
          messageId: Number(messageId),
        });
        emit(ctx, { ok: true, message: msg }, () => `Forwarded → message_id=${msg.message_id}`);
      } catch (err) {
        fail(ctx, err);
      }
    });
}
