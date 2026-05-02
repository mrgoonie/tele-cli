import type TelegramBot from "node-telegram-bot-api";

export async function getMe(bot: TelegramBot) {
  return bot.getMe();
}

export async function getChat(bot: TelegramBot, chatId: string | number) {
  return bot.getChat(chatId);
}

export async function getChatMemberCount(bot: TelegramBot, chatId: string | number) {
  return bot.getChatMemberCount(chatId);
}

export async function getChatAdministrators(bot: TelegramBot, chatId: string | number) {
  return bot.getChatAdministrators(chatId);
}
