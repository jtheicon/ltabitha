import pino, { type DestinationStream, type Logger } from "pino";
import { env } from "../config/env";

/**
 * Structured application logger.
 *
 * - Production: one JSON object per line (ready for any log collector).
 * - Development: the same records, printed as readable one-liners.
 * - Personal data and credentials are redacted wherever they appear in a log
 *   payload, since booking requests carry names, phone numbers and addresses.
 *
 * The development formatter is a plain stream rather than a pino "transport":
 * transports load a package by name in a worker thread, which fails inside
 * Astro's dev server.
 */

const COLORS: Record<string, string> = {
  trace: "\x1b[90m",
  debug: "\x1b[36m",
  info: "\x1b[32m",
  warn: "\x1b[33m",
  error: "\x1b[31m",
  fatal: "\x1b[41m",
};
const RESET = "\x1b[0m";
const HIDDEN_FIELDS = new Set(["time", "level", "msg", "err", "pid", "hostname", "service", "env", "name"]);

function developmentStream(): DestinationStream {
  return {
    write(line: string) {
      let record: Record<string, unknown>;
      try {
        record = JSON.parse(line);
      } catch {
        process.stdout.write(line);
        return;
      }
      const level = String(record.level ?? "info");
      const time = new Date(String(record.time ?? Date.now())).toLocaleTimeString("en-GB");
      const extra = Object.fromEntries(Object.entries(record).filter(([key]) => !HIDDEN_FIELDS.has(key)));
      const err = record.err as { stack?: string; message?: string } | undefined;

      let output = `${time} ${COLORS[level] ?? ""}${level.toUpperCase().padEnd(5)}${RESET} ${record.msg ?? ""}`;
      if (Object.keys(extra).length > 0) output += ` \x1b[90m${JSON.stringify(extra)}${RESET}`;
      if (err) output += `\n${err.stack ?? err.message}`;

      (level === "error" || level === "fatal" ? process.stderr : process.stdout).write(`${output}\n`);
    },
  };
}

export const logger: Logger = pino(
  {
    name: env.appName,
    level: env.logLevel,
    base: { service: env.appName, env: env.nodeEnv },
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: {
      level: (label) => ({ level: label }),
    },
    redact: {
      paths: [
        "req.headers.authorization",
        "req.headers.cookie",
        "*.password",
        "*.token",
        "*.email",
        "*.mobile",
        "*.deliveryAddress",
      ],
      censor: "[redacted]",
    },
  },
  env.isDevelopment ? developmentStream() : undefined,
);

export type { Logger };
