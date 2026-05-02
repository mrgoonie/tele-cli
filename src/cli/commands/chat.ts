import { Command } from "commander";
import { createClient } from "../../core/client";
import { getChat, getChatMemberCount, getChatAdministrators } from "../../core/chat";
import { emit, fail, getOutputCtx } from "../output";

export function registerChatCommands(program: Command): void {
  program
    .command("chat <chat_id>")
    .description("Get chat info")
    .action(async (chatId: string) => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot } = createClient({ token: program.opts().token });
        const chat = await getChat(bot, chatId);
        emit(ctx, { ok: true, chat }, () =>
          `Chat ${chat.id} | type=${chat.type} | title=${chat.title ?? chat.username ?? "-"}`,
        );
      } catch (err) {
        fail(ctx, err);
      }
    });

  program
    .command("members <chat_id>")
    .description("Get chat member count")
    .action(async (chatId: string) => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot } = createClient({ token: program.opts().token });
        const count = await getChatMemberCount(bot, chatId);
        emit(ctx, { ok: true, count }, () => `Members: ${count}`);
      } catch (err) {
        fail(ctx, err);
      }
    });

  program
    .command("admins <chat_id>")
    .description("List chat administrators")
    .action(async (chatId: string) => {
      const ctx = getOutputCtx(program.opts());
      try {
        const { bot } = createClient({ token: program.opts().token });
        const admins = await getChatAdministrators(bot, chatId);
        emit(ctx, { ok: true, admins }, () =>
          admins
            .map((a) => `${a.status}\t${a.user.id}\t@${a.user.username ?? a.user.first_name}`)
            .join("\n"),
        );
      } catch (err) {
        fail(ctx, err);
      }
    });
}
