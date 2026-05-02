# CLI Reference

Global options apply to every command:

| Flag | Effect |
| --- | --- |
| `--token <token>` | Override token resolution |
| `--json` | JSON output to stdout |
| `--quiet` | Suppress non-error output |
| `--help` | Show help for the (sub)command |
| `--version` | Print CLI version |

## Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Success |
| 1 | Generic / runtime error |
| 2 | Authentication / token error |

## Auth resolution chain

In order, first hit wins:

1. `--token` flag
2. `TELEGRAM_BOT_TOKEN` env var
3. `.env.local`, then `.env` in the current working directory
4. `./.tele-clirc.json` → `{ "token": "..." }`
5. User config:
   - Linux/macOS: `$XDG_CONFIG_HOME/tele-cli/config.json` (default `~/.config/tele-cli/config.json`)
   - Windows: `%APPDATA%\tele-cli\config.json`

Use `tele doctor` to see which layer resolved the token (token value is redacted).

## Commands

### Auth

- **`tele me`** — calls `getMe`, prints bot identity.
- **`tele login --token <token>`** — writes token to user config (mode 0600 on POSIX).
- **`tele doctor`** — verifies resolution + connectivity. Use when debugging.

### Messaging

- **`tele send <chat_id> <text> [--parse-mode <m>] [--reply-to <id>] [--silent] [--no-preview]`**
- **`tele edit <chat_id> <message_id> <text> [--parse-mode <m>]`**
- **`tele delete <chat_id> <message_id>`**
- **`tele forward <from_chat_id> <to_chat_id> <message_id>`**

`<chat_id>` accepts numeric IDs (`123456789`), negative supergroup IDs (`-1001234567890`),
or `@username` for public channels.

`--parse-mode` values: `Markdown`, `MarkdownV2`, `HTML`.

### Media

- **`tele send-photo <chat_id> <source> [-c <caption>] [--parse-mode <m>] [--silent]`**
- **`tele send-document <chat_id> <source>`**
- **`tele send-audio <chat_id> <source>`**
- **`tele send-video <chat_id> <source>`**

`<source>` is a local filesystem path or an `https?://` URL.

### Chat

- **`tele chat <chat_id>`** — `getChat`
- **`tele members <chat_id>`** — `getChatMemberCount`
- **`tele admins <chat_id>`** — `getChatAdministrators`

### Updates

- **`tele updates [--offset N] [--limit N] [--timeout S]`** — fetch a single batch.
- **`tele listen`** — continuous long-poll; prints each update as a line. Combine with `--json` for jq pipelines. Ctrl-C / SIGTERM aborts cleanly.

### Webhooks

- **`tele webhook set <url> [--secret <s>] [--max <n>] [--drop-pending]`**
- **`tele webhook delete [--drop-pending]`**
- **`tele webhook info`**

## JSON output shape

All commands emit a top-level object with `ok: boolean`. Successful results include
the relevant Telegram payload (`me`, `message`, `chat`, `info`, `count`, etc.).
Errors emit `{ "ok": false, "error": "<message>" }` to **stderr** and exit non-zero.
