import { Command } from "commander";
import { createClient } from "../../core/client";
import { setWebhook, deleteWebhook, getWebhookInfo } from "../../core/webhook";
import { emit, fail, getOutputCtx } from "../output";

export function registerWebhookCommands(program: Command): void {
  const wh = program.command("webhook").description("Manage Telegram webhooks");

  wh.command("set <url>")
    .description("Set webhook URL")
    .option("--secret <token>", "Secret token sent in X-Telegram-Bot-Api-Secret-Token header")
    .option("--max <n>", "Max simultaneous connections", parseInt)
    .option("--drop-pending", "Drop pending updates")
    .action(async (url: string, opts) => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot } = createClient({ token: program.opts().token });
        const ok = await setWebhook(bot, {
          url,
          secretToken: opts.secret,
          maxConnections: opts.max,
          dropPendingUpdates: !!opts.dropPending,
        });
        emit(ctx, { ok }, () => `Webhook set: ${ok}`);
      } catch (err) {
        fail(ctx, err);
      }
    });

  wh.command("delete")
    .description("Delete the current webhook")
    .option("--drop-pending", "Drop pending updates")
    .action(async (opts) => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot } = createClient({ token: program.opts().token });
        const ok = await deleteWebhook(bot, !!opts.dropPending);
        emit(ctx, { ok }, () => `Webhook deleted: ${ok}`);
      } catch (err) {
        fail(ctx, err);
      }
    });

  wh.command("info")
    .description("Show current webhook info")
    .action(async () => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot } = createClient({ token: program.opts().token });
        const info = await getWebhookInfo(bot);
        emit(ctx, { ok: true, info }, () =>
          `URL: ${info.url || "(none)"} | pending: ${info.pending_update_count}`,
        );
      } catch (err) {
        fail(ctx, err);
      }
    });
}
