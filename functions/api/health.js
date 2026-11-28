// Cloudflare Pages Function: GET /api/health
// Tells the site whether BradBot can actually answer (drives the online/offline badge).
//
// LiteLLM's /health/liveliness only proves the gateway process is up. If vLLM is
// stopped, LiteLLM still answers that, but every chat fails. So instead we ask the
// model for a single token through the same path the chat uses
// (/v1/chat/completions, already allowed by Caddy). The result is cached at the
// edge for a short time so page views don't each hit the GPU.

const CACHE_SECONDS = 30;

const respond = (online) =>
  new Response(JSON.stringify({ online }), {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

async function probeModel(env) {
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${env.LITELLM_KEY}`,
  };
  if (env.CF_ACCESS_CLIENT_ID && env.CF_ACCESS_CLIENT_SECRET) {
    headers["CF-Access-Client-Id"] = env.CF_ACCESS_CLIENT_ID;
    headers["CF-Access-Client-Secret"] = env.CF_ACCESS_CLIENT_SECRET;
  }
  try {
    const r = await fetch(`${env.LITELLM_URL}/v1/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: env.MODEL_NAME,
        messages: [{ role: "user", content: "ping" }],
        max_tokens: 1,
        temperature: 0,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return false;
    const data = await r.json().catch(() => null);
    return Array.isArray(data?.choices) && data.choices.length > 0;
  } catch {
    return false;
  }
}

export async function onRequestGet({ request, env, waitUntil }) {
  // Edge cache keyed on a fixed internal URL (never sent anywhere).
  const cache = caches.default;
  const cacheKey = new Request(new URL("/api/health/__probe", request.url).toString());

  const cached = await cache.match(cacheKey).catch(() => null);
  if (cached) {
    const d = await cached.json().catch(() => null);
    if (d && typeof d.online === "boolean") return respond(d.online);
  }

  const online = await probeModel(env);
  const toCache = new Response(JSON.stringify({ online }), {
    headers: { "Content-Type": "application/json", "Cache-Control": `max-age=${CACHE_SECONDS}` },
  });
  waitUntil(cache.put(cacheKey, toCache).catch(() => {}));
  return respond(online);
}
