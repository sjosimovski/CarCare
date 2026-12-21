/**
 * lib/logger.ts
 * ----------------------------------------------------------------------------
 * A tiny structured logger. In a real system you'd use pino or winston; for a
 * student project a thin wrapper around console keeps things readable while
 * still giving us consistent, timestamped, level-tagged output.
 */

type Level = 'info' | 'warn' | 'error';

function log(level: Level, message: string, meta?: Record<string, unknown>): void {
  // One line per log, machine-parseable-ish, with a timestamp and level.
  const entry = {
    time: new Date().toISOString(),
    level,
    service: 'auth-service',
    message,
    ...meta,
  };
  // Errors go to stderr, everything else to stdout.
  const line = JSON.stringify(entry);
  if (level === 'error') console.error(line);
  else console.log(line);
}

export const logger = {
  info: (msg: string, meta?: Record<string, unknown>) => log('info', msg, meta),
  warn: (msg: string, meta?: Record<string, unknown>) => log('warn', msg, meta),
  error: (msg: string, meta?: Record<string, unknown>) => log('error', msg, meta),
};
