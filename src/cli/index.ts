#!/usr/bin/env node
import { Command } from "commander";
import { registerAuthCommands } from "./commands/auth";
import { registerMessageCommands } from "./commands/messages";
import { registerMediaCommands } from "./commands/media";
import { registerChatCommands } from "./commands/chat";
import { registerUpdateCommands } from "./commands/updates";
import { registerWebhookCommands } from "./commands/webhook";

const program = new Command();

program
  .name("tele")
  .description("Telegram Bot CLI (powered by node-telegram-bot-api)")
  .version("0.1.0")
  .option("--token <token>", "Bot token (overrides env / config)")
  .option("--json", "Output JSON instead of text")
  .option("--quiet", "Suppress non-error output")
  .showHelpAfterError();

registerAuthCommands(program);
registerMessageCommands(program);
registerMediaCommands(program);
registerChatCommands(program);
registerUpdateCommands(program);
registerWebhookCommands(program);

program.parseAsync(process.argv).catch((err) => {
  process.stderr.write(`Fatal: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
