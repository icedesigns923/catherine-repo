// Pure helpers for turning storage configuration and upstream failures
// into specific, safe error messages. Dependency-free so they can be
// unit-checked outside Next.js. Nothing here ever includes the
// service_role key value: a JWT key is only inspected for its public
// `role` claim so a pasted anon/public key can be named as the problem.

// Returns a specific problem description, or null when the pair looks
// usable. This catches the common paste mistakes (anon key instead of
// service_role, URL with a /storage/v1 suffix) before any request, so
// the admin sees the actual cause instead of a generic upload failure.
export function describeStorageConfigProblem(
  rawUrl: string,
  rawKey: string,
): string | null {
  const url = (rawUrl || '').trim().replace(/\/+$/, '');
  const key = (rawKey || '').trim();
  if (!url || key.length < 20) {
    return 'File storage is not configured on the server. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the hosting environment variables.';
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return 'SUPABASE_URL is not a valid URL. It should look like https://<project-ref>.supabase.co with nothing after it.';
  }
  const isLocalhost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (parsed.protocol !== 'https:' && !isLocalhost) {
    return 'SUPABASE_URL must start with https:// (for example https://<project-ref>.supabase.co).';
  }
  if (parsed.pathname && parsed.pathname !== '/') {
    return 'SUPABASE_URL should be only https://<project-ref>.supabase.co — remove any path after it, such as /storage/v1.';
  }
  if (key.startsWith('sb_publishable_')) {
    return 'SUPABASE_SERVICE_ROLE_KEY holds a publishable (public) key. Paste the secret/service_role key from Supabase Settings → API instead.';
  }
  if (/^bearer\s/i.test(key) || /^["']/.test(key) || /\s/.test(key)) {
    return 'SUPABASE_SERVICE_ROLE_KEY should be the plain key only — remove any "Bearer " prefix, surrounding quotes or spaces when pasting it.';
  }
  // Legacy Supabase keys are JWTs whose payload carries a role claim.
  const parts = key.split('.');
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(
        Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'),
      ) as { role?: unknown };
      if (typeof payload.role === 'string' && payload.role !== 'service_role') {
        return `SUPABASE_SERVICE_ROLE_KEY holds a "${payload.role}" key, not the service_role key. Paste the service_role key from Supabase Settings → API instead.`;
      }
    } catch {
      // Not a decodable JWT payload; leave the upstream response to judge.
    }
  }
  return null;
}

// Headers for a Supabase Storage request, by key type. The new secret
// keys (sb_secret_...) are not JWTs: sending one as
// `Authorization: Bearer ...` makes Storage try to parse it as a JWS
// and reject the request with 400 "JWS Protected Header is invalid"
// (seen in Catherine's preview upload, 2026-12-30). Supabase's own
// migration guide says send publishable/secret keys on the `apikey`
// header only. Legacy service_role keys ARE JWTs and Storage expects
// them on both headers, so those keep the old pair.
export function storageAuthHeaders(key: string): Record<string, string> {
  const trimmed = (key || '').trim();
  if (trimmed.startsWith('sb_secret_') || trimmed.startsWith('sb_publishable_')) {
    return { apikey: trimmed };
  }
  return {
    Authorization: `Bearer ${trimmed}`,
    apikey: trimmed,
  };
}

// Extract a short, safe message from a Supabase Storage error body.
// Supabase returns JSON like {"statusCode":"404","error":"Bucket not
// found","message":"Bucket not found"}; that text never contains the
// API key, and it is truncated before display regardless.
export function upstreamErrorMessage(bodyText: string): string {
  const text = (bodyText || '').trim();
  if (!text) return '';
  try {
    const data = JSON.parse(text) as Record<string, unknown>;
    const message =
      (typeof data.message === 'string' && data.message) ||
      (typeof data.error === 'string' && data.error) ||
      '';
    return message.slice(0, 200);
  } catch {
    return text.slice(0, 200);
  }
}

// User-facing sentence for an upstream storage failure, naming the
// status and Supabase's own message plus where to check. `action` is
// "upload", "download" or "delete".
export function describeUpstreamFailure(
  action: string,
  status: number,
  message: string,
): string {
  const detail = message ? ` (${message})` : '';
  if (status === 0) {
    return `File ${action} failed: the server could not reach Supabase Storage${detail}. Check SUPABASE_URL in the hosting environment variables.`;
  }
  if (/jws|invalid jwt/i.test(message)) {
    return `File ${action} failed: Supabase Storage rejected the API key format${detail}. SUPABASE_SERVICE_ROLE_KEY should be the plain secret (sb_secret_...) or legacy service_role key from Supabase Settings → API, with no "Bearer " prefix or quotes.`;
  }
  return `File ${action} failed: Supabase Storage returned ${status}${detail}. Check SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and that the private ice-files bucket exists in that Supabase project.`;
}
