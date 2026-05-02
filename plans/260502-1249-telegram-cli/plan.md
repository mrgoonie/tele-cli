# Telegram CLI — Plan

**Date:** 2026-05-02
**Mode:** `/ck:agentize --cli --auto`
**Target:** `node-telegram-bot-api` (npm)
**CWD:** `D:\www\oss\tele-cli`

## Goal

Single-package TypeScript CLI wrapping `node-telegram-bot-api` for scriptable Telegram bot operations.

## Decisions (auto)

- **Mode:** `--cli` (user said "CLI"); keep `src/core/` shape so MCP wrap is later-trivial.
- **Stack:** Node.js ≥ 18, TypeScript, `commander`, `dotenv`, `node-telegram-bot-api`.
- **Output:** all commands support `--json`; default human text.
- **Auth:** resolution chain — `--token` flag → `TELEGRAM_BOT_TOKEN` env → `.env.local` → `.env` → `~/.config/tele-cli/config.json`.
- **Package name:** `tele-cli` (bin: `tele`).

## Capabilities (Agentization Map)

| Cap | Core fn | Inputs | Side effects | Agent | CLI |
|---|---|---|---|---|---|
| auth check | `getMe` | token | net | H | H |
| send text | `sendMessage` | chat, text, parse_mode | net | H | H |
| send photo | `sendPhoto` | chat, path/url, caption | net, fs | H | H |
| send document | `sendDocument` | chat, path/url, caption | net, fs | H | H |
| edit message | `editMessageText` | chat, msg_id, text | net | M | M |
| delete message | `deleteMessage` | chat, msg_id | net | M | M |
| forward | `forwardMessage` | from, to, msg_id | net | M | M |
| get chat | `getChat` | chat | net | H | M |
| member count | `getChatMemberCount` | chat | net | M | L |
| listen (poll) | `getUpdates` loop | offset, timeout | net, stdout | H | H |
| set webhook | `setWebHook` | url, secret | net | M | L |
| delete webhook | `deleteWebHook` | — | net | L | L |
| webhook info | `getWebHookInfo` | — | net | M | L |

## Phases

- [x] Scaffold (package.json, tsconfig, gitignore)
- [x] core/ layer (client, messages, media, chat, updates, webhook)
- [x] cli/ layer (commander entry, command modules, output formatter)
- [x] config (token resolution chain)
- [x] docs (README, docs/cli.md)
- [ ] tests (vitest, run after `npm install`)
- [ ] CI (`.github/workflows/ci.yml`)

## Run

```
npm install
npm run build
npm link            # or: node dist/cli/index.js
tele me --token <token>
tele send <chat_id> "Hello"
```
