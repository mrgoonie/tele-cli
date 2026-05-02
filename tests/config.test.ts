import { describe, it, expect, afterEach } from "vitest";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { resolveToken, redact } from "../src/config";

describe("resolveToken", () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "tele-cli-"));

  afterEach(() => {
    delete process.env.TELEGRAM_BOT_TOKEN;
    for (const f of [".env", ".env.local", ".tele-clirc.json"]) {
      const p = path.join(cwd, f);
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
  });

  it("prefers --token flag", () => {
    process.env.TELEGRAM_BOT_TOKEN = "fromenv";
    const r = resolveToken({ token: "fromflag", cwd });
    expect(r.token).toBe("fromflag");
    expect(r.source).toBe("flag");
  });

  it("falls back to env", () => {
    process.env.TELEGRAM_BOT_TOKEN = "envtok";
    const r = resolveToken({ cwd });
    expect(r.token).toBe("envtok");
    expect(r.source).toBe("env");
  });

  it("reads project rc", () => {
    fs.writeFileSync(path.join(cwd, ".tele-clirc.json"), JSON.stringify({ token: "proj" }));
    const r = resolveToken({ cwd });
    expect(r.token).toBe("proj");
    expect(r.source).toBe("project-config");
  });

  it("throws when nothing found", () => {
    expect(() => resolveToken({ cwd })).toThrow(/token not found/i);
  });
});

describe("redact", () => {
  it("masks middle of token", () => {
    expect(redact("1234567890abcdef")).toMatch(/^1234.+cdef$/);
  });
  it("collapses short tokens", () => {
    expect(redact("xx")).toBe("***");
  });
});
