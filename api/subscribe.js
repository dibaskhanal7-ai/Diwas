const productionOrigin = 'https://diwas-khanal.com.np';

const { createHash } = require('node:crypto');
const windowSeconds = 900;
const rateLimitScript = [
  "local count = redis.call('INCR', KEYS[1])",
  "if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end",
  "return count",
].join('\n');

async function limited(ip) {
  const { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, KV_REST_API_URL, KV_REST_API_TOKEN } = process.env;
  const [url, token] = UPSTASH_REDIS_REST_URL && UPSTASH_REDIS_REST_TOKEN
    ? [UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN]
    : [KV_REST_API_URL, KV_REST_API_TOKEN];
  if (!url || !token) throw new Error('Rate limiter is not configured');
  const key = createHash('sha256').update(ip).digest('hex');
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(['EVAL', rateLimitScript, 1, 'newsletter:' + key, windowSeconds]),
    signal: AbortSignal.timeout(2000),
  });
  if (!response.ok) throw new Error('Rate limiter failed');
  const { result } = await response.json();
  if (!Number.isInteger(result)) throw new Error('Invalid rate limiter response');
  return result > 5;
}

module.exports = async function subscribe(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const allowedOrigin = process.env.SUBSCRIBE_SITE_ORIGIN || productionOrigin;
  if (![productionOrigin, allowedOrigin, process.env.VERCEL_URL && 'https://' + process.env.VERCEL_URL].filter(Boolean).includes(req.headers.origin) ||
      !/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] ?? '') ||
      Number(req.headers['content-length']) > 2048) {
    return res.status(403).json({ error: 'Unsupported request' });
  }

  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body) ||
      Buffer.byteLength(JSON.stringify(req.body)) > 2048) {
    return res.status(400).json({ error: 'Unsupported request' });
  }
  if (req.body.website) return res.status(202).json({ accepted: true });

  const email = typeof req.body.email === 'string' ? req.body.email.trim() : null;
  if (typeof email !== 'string' || email.length > 254 ||
      !/^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address' });
  }

  const apiKey = process.env.BUTTONDOWN_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'Signup unavailable' });

  const ip = String(req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  try {
    if (await limited(ip)) {
      res.setHeader('Retry-After', String(windowSeconds));
      return res.status(429).json({ error: 'Signup unavailable' });
    }
    const result = await fetch('https://api.buttondown.com/v1/subscribers', {
      method: 'POST',
      headers: { Authorization: 'Token ' + apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email_address: email, type: 'unactivated' }),
      signal: AbortSignal.timeout(8000),
    });
    if (result.ok) return res.status(202).json({ accepted: true });
    // Use the same response for existing and newly accepted addresses.
    if (result.status === 400 || result.status === 409) {
      const body = await result.json().catch(() => null);
      if (/duplicate|already (?:subscribed|exists|been used|in use)/i.test(JSON.stringify(body))) {
        return res.status(202).json({ accepted: true });
      }
    }
    console.warn('Weekly Macro Brief provider HTTP', result.status);
  } catch {
    console.warn('Weekly Macro Brief provider request failed');
  }
  return res.status(503).json({ error: 'Signup unavailable' });
};
