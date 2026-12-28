export interface SebVerificationResult {
  verified: boolean;
  headerPresent: boolean;
  requestHashPresent: boolean;
  configKeyHashPresent: boolean;
  mode: 'none' | 'url_sha256' | 'allowlist_hash' | 'dev_mock' | 'mismatch';
  reason: string;
}

function parseCsvEnv(value?: string): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

async function sha256Hex(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  const digestBuffer = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digestBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toLowerCase();
}

function timingSafeStringEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

/**
 * Verifies Safe Exam Browser (SEB) request headers:
 * - x-safeexambrowser-requesthash: SHA-256(fullUrlWithoutHash + BrowserExamKey) OR allowlisted hash
 * - x-safeexambrowser-configkeyhash: SHA-256(fullUrlWithoutHash + ConfigKey) OR allowlisted hash
 *
 * Compatible with both Next.js Edge Middleware and Node Route Handlers.
 */
export async function verifySebHeaders(
  headers: Headers,
  requestUrl: string
): Promise<SebVerificationResult> {
  const requestHash = headers.get('x-safeexambrowser-requesthash')?.trim().toLowerCase() || '';
  const configKeyHash = headers.get('x-safeexambrowser-configkeyhash')?.trim().toLowerCase() || '';
  const userAgent = headers.get('user-agent') || '';

  const requestHashPresent = Boolean(requestHash);
  const configKeyHashPresent = Boolean(configKeyHash);
  const headerPresent = requestHashPresent || configKeyHashPresent;

  // Dev mock escape hatch (explicitly opt-in via SEB_ALLOW_DEV_MOCK=true in non-production)
  const allowDevMock =
    process.env.SEB_ALLOW_DEV_MOCK === 'true' &&
    process.env.NODE_ENV !== 'production';

  if (allowDevMock && requestHash === 'dev-mock-seb') {
    return {
      verified: true,
      headerPresent: true,
      requestHashPresent,
      configKeyHashPresent,
      mode: 'dev_mock',
      reason: 'Terverifikasi menggunakan mode pengembangan SEB_ALLOW_DEV_MOCK.',
    };
  }

  if (!headerPresent) {
    return {
      verified: false,
      headerPresent: false,
      requestHashPresent: false,
      configKeyHashPresent: false,
      mode: 'none',
      reason:
        'Header Safe Exam Browser (x-safeexambrowser-requesthash / x-safeexambrowser-configkeyhash) tidak ditemukan.',
    };
  }

  const allowedBrowserKeys = parseCsvEnv(process.env.SEB_BROWSER_EXAM_KEYS);
  const allowedStaticHashes = parseCsvEnv(process.env.SEB_CONFIG_KEY_HASHES);

  // Strip fragment if present per SEB Request Hash spec
  const urlWithoutFragment = requestUrl.split('#')[0];

  // 1. Validate SHA-256(url + BrowserExamKey) against SEB_BROWSER_EXAM_KEYS
  if (requestHash && allowedBrowserKeys.length > 0) {
    for (const key of allowedBrowserKeys) {
      const expected = await sha256Hex(`${urlWithoutFragment}${key}`);
      if (timingSafeStringEqual(requestHash, expected)) {
        return {
          verified: true,
          headerPresent: true,
          requestHashPresent,
          configKeyHashPresent,
          mode: 'url_sha256',
          reason: 'SEB Request Hash cocok dengan SEB_BROWSER_EXAM_KEYS.',
        };
      }
    }
  }

  // 2. Validate against static allowlisted hashes / ConfigKey hashes
  if (allowedStaticHashes.length > 0) {
    for (const allowedHash of allowedStaticHashes) {
      if (
        (requestHash && timingSafeStringEqual(requestHash, allowedHash)) ||
        (configKeyHash && timingSafeStringEqual(configKeyHash, allowedHash))
      ) {
        return {
          verified: true,
          headerPresent: true,
          requestHashPresent,
          configKeyHashPresent,
          mode: 'allowlist_hash',
          reason: 'SEB header cocok dengan SEB_CONFIG_KEY_HASHES.',
        };
      }
    }
  }

  // 3. If env allowlist is empty in local dev with explicit User-Agent hint? Fail closed unless allowlist matches.
  return {
    verified: false,
    headerPresent: true,
    requestHashPresent,
    configKeyHashPresent,
    mode: 'mismatch',
    reason:
      userAgent.toLowerCase().includes('seb')
        ? 'Header SEB ditemukan tetapi tidak cocok dengan SEB_BROWSER_EXAM_KEYS / SEB_CONFIG_KEY_HASHES di server.'
        : 'Hash verifikasi SEB tidak valid atau allowlist SEB server belum dikonfigurasi.',
  };
}
