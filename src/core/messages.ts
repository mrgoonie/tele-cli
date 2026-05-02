import type TelegramBot from "node-telegram-bot-api";

export type ParseMode = "Markdown" | "MarkdownV2" | "HTML";

export interface SendTextParams {
  chatId: string | number;
  text: string;
  parseMode?: ParseMode;
  disableWebPagePreview?: boolean;
  replyToMessageId?: number;
  silent?: boolean;
}

export async function sendText(bot: TelegramBot, p: SendTextParams) {
  return bot.sendMessage(p.chatId, p.text, {
    parse_mode: p.parseMode,
    disable_web_page_preview: p.disableWebPagePreview,
    reply_to_message_id: p.replyToMessageId,
    disable_notification: p.silent,
  });
}

export async function editText(
  bot: TelegramBot,
  params: { chatId: string | number; messageId: number; text: string; parseMode?: ParseMode },
) {
  return bot.editMessageText(params.text, {
    chat_id: params.chatId,
    message_id: params.messageId,
    parse_mode: params.parseMode,
  });
}

export async function deleteMessage(
  bot: TelegramBot,
  params: { chatId: string | number; messageId: number },
) {
  return bot.deleteMessage(params.chatId, params.messageId);
}

export async function forwardMessage(
  bot: TelegramBot,
  params: { fromChatId: string | number; toChatId: string | number; messageId: number },
) {
  return bot.forwardMessage(params.toChatId, params.fromChatId, params.messageId);
}
