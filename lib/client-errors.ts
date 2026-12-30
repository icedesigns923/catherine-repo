// Turn any thrown value into a specific, safe message. Firebase errors
// carry a useful `code` (for example permission-denied); DOMExceptions
// and plain objects are not always `instanceof Error`, which used to
// collapse real causes into a generic "Upload failed."
export function describeClientError(err: unknown, fallback: string): string {
  if (typeof err === 'string' && err.trim()) return err.trim().slice(0, 500);
  if (err && typeof err === 'object') {
    const record = err as Record<string, unknown>;
    const code = typeof record.code === 'string' ? record.code.trim() : '';
    const message =
      typeof record.message === 'string' && record.message.trim()
        ? record.message.trim()
        : err instanceof Error
          ? err.message.trim()
          : '';
    if (code && message && !message.includes(code)) {
      return `${message} (${code})`.slice(0, 500);
    }
    if (message) return message.slice(0, 500);
    if (code) return `${fallback} (${code})`;
    const name = typeof record.name === 'string' ? record.name.trim() : '';
    if (name && name !== 'Error') return `${fallback} (${name})`;
  }
  return fallback;
}

export function stageError(stage: string, err: unknown): Error {
  return new Error(`${stage}: ${describeClientError(err, 'unknown error')}`);
}
