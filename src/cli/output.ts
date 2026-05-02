export type OutputMode = "text" | "json";

export interface OutputContext {
  mode: OutputMode;
  quiet: boolean;
}

export function getOutputCtx(opts: { json?: boolean; quiet?: boolean }): OutputContext {
  return { mode: opts.json ? "json" : "text", quiet: !!opts.quiet };
}

export function emit(ctx: OutputContext, data: unknown, textRender?: () => string): void {
  if (ctx.quiet) return;
  if (ctx.mode === "json") {
    process.stdout.write(JSON.stringify(data, null, 2) + "\n");
  } else if (textRender) {
    process.stdout.write(textRender() + "\n");
  } else {
    process.stdout.write(JSON.stringify(data, null, 2) + "\n");
  }
}

export function fail(ctx: OutputContext, err: unknown, exitCode = 1): never {
  const message = err instanceof Error ? err.message : String(err);
  if (ctx.mode === "json") {
    process.stderr.write(JSON.stringify({ ok: false, error: message }, null, 2) + "\n");
  } else {
    process.stderr.write(`Error: ${message}\n`);
  }
  process.exit(exitCode);
}
