import { Command } from "commander";
import { createClient } from "../../core/client";
import { getUpdates, listen } from "../../core/updates";
import { emit, fail, getOutputCtx } from "../output";

export function registerUpdateCommands(program: Command): void {
  program
    .command("updates")
    .description("Fetch pending updates once (long-poll one tick)")
    .option("--offset <n>", "Update offset", parseInt)
    .option("--limit <n>", "Max updates", parseInt)
    .option("--timeout <s>", "Long-poll timeout seconds", parseInt)
    .action(async (opts) => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot } = createClient({ token: program.opts().token });
        const updates = await getUpdates(bot, {
          offset: opts.offset,
          limit: opts.limit,
          timeout: opts.timeout,
        });
        emit(ctx, { ok: true, count: updates.length, updates }, () =>
          updates
            .map((u) => `#${u.update_id}\t${u.message?.text ?? JSON.stringify(u).slice(0, 80)}`)
            .join("\n") || "No updates.",
        );
      } catch (err) {
        fail(ctx, err);
      }
    });

  program
    .command("listen")
    .description("Long-poll for updates and stream them to stdout (Ctrl-C to stop)")
    .action(async () => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot } = createClient({ token: program.opts().token });
        const ac = new AbortController();
        process.on("SIGINT", () => ac.abort());
        process.on("SIGTERM", () => ac.abort());
        await listen(bot, {
          signal: ac.signal,
          onUpdate: (u) => {
            if (ctx.mode === "json") {
              process.stdout.write(JSON.stringify(u) + "\n");
            } else {
              const txt = u.message?.text ?? JSON.stringify(u).slice(0, 120);
              const from = u.message?.from?.username ?? u.message?.from?.first_name ?? "?";
              process.stdout.write(`#${u.update_id} @${from}: ${txt}\n`);
            }
          },
        });
      } catch (err) {
        fail(ctx, err);
      }
    });
}
