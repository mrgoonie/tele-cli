import { Command } from "commander";
import { createClient } from "../../core/client";
import { resolveToken, saveUserToken, redact } from "../../config";
import { emit, fail, getOutputCtx } from "../output";

export function registerAuthCommands(program: Command): void {
  program
    .command("me")
    .description("Verify the bot token by calling getMe")
    .action(async () => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot, resolved } = createClient({ token: program.opts().token });
        const me = await bot.getMe();
        emit(ctx, { ok: true, source: resolved.source, me }, () =>
          `Authenticated as @${me.username} (id=${me.id}) [token via ${resolved.source}]`,
        );
      } catch (err) {
        fail(ctx, err, 2);
      }
    });

  program
    .command("login")
    .description("Save bot token to user config (~/.config/tele-cli/config.json)")
    .requiredOption("--token <token>", "Bot token from @BotFather")
    .action(async (opts: { token: string }) => {
      const ctx = getOutputCtx(program.opts());
      try {
        const p = saveUserToken(opts.token);
        emit(ctx, { ok: true, path: p }, () => `Saved token to ${p}`);
      } catch (err) {
        fail(ctx, err);
      }
    });

  program
    .command("doctor")
    .description("Diagnose token resolution and connectivity")
    .action(async () => {
      const ctx = getOutputCtx(program.opts());
      try {
        const resolved = resolveToken({ token: program.opts().token });
        const { bot } = createClient({ token: resolved.token });
        const me = await bot.getMe();
        emit(
          ctx,
          { ok: true, source: resolved.source, token: redact(resolved.token), botId: me.id },
          () =>
            `OK | source=${resolved.source} | token=${redact(resolved.token)} | bot=@${me.username}`,
        );
      } catch (err) {
        fail(ctx, err, 2);
      }
    });
}
