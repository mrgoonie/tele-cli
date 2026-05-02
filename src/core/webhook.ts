import type TelegramBot from "node-telegram-bot-api";

export interface SetWebhookParams {
  url: string;
  secretToken?: string;
  maxConnections?: number;
  allowedUpdates?: string[];
  dropPendingUpdates?: boolean;
}

export async function setWebhook(bot: TelegramBot, p: SetWebhookParams) {
  return bot.setWebHook(p.url, {
    secret_token: p.secretToken,
    max_connections: p.maxConnections,
    allowed_updates: p.allowedUpdates,
    drop_pending_updates: p.dropPendingUpdates,
  } as Parameters<TelegramBot["setWebHook"]>[1]);
}

export async function deleteWebhook(bot: TelegramBot, _dropPending = false) {
  // node-telegram-bot-api types omit the drop_pending_updates flag; pass via cast.
  return (bot.deleteWebHook as unknown as (opts?: { drop_pending_updates?: boolean }) => Promise<boolean>)(
    { drop_pending_updates: _dropPending },
  );
}

export async function getWebhookInfo(bot: TelegramBot) {
  return bot.getWebHookInfo();
}
