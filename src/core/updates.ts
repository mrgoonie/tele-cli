import type TelegramBot from "node-telegram-bot-api";

export interface GetUpdatesParams {
  offset?: number;
  limit?: number;
  timeout?: number;
  allowedUpdates?: string[];
}

export async function getUpdates(bot: TelegramBot, p: GetUpdatesParams = {}) {
  return bot.getUpdates({
    offset: p.offset,
    limit: p.limit,
    timeout: p.timeout,
    allowed_updates: p.allowedUpdates,
  } as Parameters<TelegramBot["getUpdates"]>[0]);
}

export interface ListenOptions {
  pollInterval?: number;
  onUpdate: (update: TelegramBot.Update) => void | Promise<void>;
  signal?: AbortSignal;
}

export async function listen(bot: TelegramBot, opts: ListenOptions): Promise<void> {
  let offset = 0;
  const timeoutSec = 30;

  while (!opts.signal?.aborted) {
    try {
      const updates = await bot.getUpdates({
        offset,
        timeout: timeoutSec,
      } as Parameters<TelegramBot["getUpdates"]>[0]);

      for (const u of updates) {
        offset = u.update_id + 1;
        await opts.onUpdate(u);
      }
    } catch (err) {
      if (opts.signal?.aborted) return;
      const wait = opts.pollInterval ?? 2000;
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}
