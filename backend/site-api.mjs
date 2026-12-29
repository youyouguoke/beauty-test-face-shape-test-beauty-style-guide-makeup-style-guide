// The site's own Worker API, per .shipsite/plan/backend-contract.md.
// The quiz scores in the browser; the only server work is the metered
// personalized report (owner-key LLM), the read-only quota/plan answers,
// the contact form and the aggregate analytics events.

const SHAPES = ["oval", "round", "square", "heart", "oblong", "diamond"];
const SITE_VERSION_ID = process.env.SHIPSITE_EVENT_VERSION || null; // worker: use env instead
function versionId(env) {
  return env.SHIPSITE_EVENT_VERSION || env.CF_VERSION_METADATA?.id || null;
}

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });

// Visitor identity: one opaque cookie, a year long, no personal data.
function visitorId(request) {
  const cookie = request.headers.get("Cookie") ?? "";
  const m = cookie.match(/(?:^|;\s*)fst_vid=([A-Za-z0-9_-]{8,64})/);
  if (m) return m[1];
  const id =
    globalThis.crypto?.randomUUID?.().replace(/-/g, "") ??
    Math.random().toString(36).slice(2) + Date.now().toString(36);
  return id;
}
function visitorCookie(id) {
  return `fst_vid=${id}; Path=/; Max-Age=31536000; SameSite=Lax; HttpOnly; Secure`;
}
function wantsHtml(request) {
  const accept = request.headers.get("Accept") ?? "";
  return accept.includes("text/html");
}
function clientIp(request) {
  return request.headers.get("CF-Connecting-IP") ?? "local";
}
const today = () => new Date().toISOString().slice(0, 10);
const thisMonth = () => new Date().toISOString().slice(0, 7);

// Burst guard (5 requests per hour per IP) for metered routes.
const burst = new Map();
function burstOk(ip, key, limit = 5) {
  const now = Date.now();
  const slot = `${ip}:${key}`;
  const hits = (burst.get(slot) ?? []).filter((t) => now - t < 3600_000);
  if (hits.length >= limit) return false;
  hits.push(now);
  burst.set(slot, hits);
  return true;
}

async function readCounter(db, visitor, userId, period) {
  const row = await db
    .prepare("SELECT used FROM usage_counters WHERE visitor_id=? AND user_id IS ? AND period=?")
    .bind(visitor, userId ?? null, period)
    .first();
  return row?.used ?? 0;
}
async function bumpCounter(db, visitor, userId, period) {
  await db
    .prepare(
      "INSERT INTO usage_counters (visitor_id, user_id, period, used) VALUES (?,?,?,1) ON CONFLICT(visitor_id,user_id,period) DO UPDATE SET used=used+1",
    )
    .bind(visitor, userId ?? null, period)
    .run();
}

async function generateReport(request, env) {
  const db = env.DB;
  if (!db) return json({ error: "db_unavailable", detail: "the site's database is not bound yet" }, 503);
  if (!env.LLM_API_KEY)
    return json({ error: "api_key_missing", detail: "LLM_API_KEY is not set on this Worker yet" }, 503);
  if (!burstOk(clientIp(request), "report")) return json({ error: "rate_limited", detail: "try again later" }, 429);

  let body;
  try { body = await request.json(); } catch { return json({ error: "invalid_input", detail: "body must be JSON" }, 400); }
  const shape = body?.quiz_result;
  if (!SHAPES.includes(shape))
    return json({ error: "invalid_input", detail: "quiz_result must be one of oval|round|square|heart|oblong|diamond" }, 400);
  const preferences = typeof body?.preferences === "string" ? body.preferences.slice(0, 500) : "";
  const skinType = typeof body?.skin_type === "string" ? body.skin_type.slice(0, 80) : "";
  const hairDensity = typeof body?.hair_density === "string" ? body.hair_density.slice(0, 80) : "";

  const visitor = visitorId(request);
  const period = today(); // anonymous: 1/day. A signed-in caller (once sign-in keys land) uses YYYY-MM.
  const used = await readCounter(db, visitor, null, period);
  if (used >= 1) {
    const reset = `${today()}T23:59:59Z`;
    return json({ error: "quota_exhausted", detail: "1 personalized report per day without signing in", reset }, 429, { "X-Quota-Reset": reset });
  }

  const base = env.LLM_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai";
  const model = env.LLM_MODEL || "gemini-flash-latest";
  const system =
    "You write short, concrete personal style guides for a person's face shape. " +
    "Answer with JSON only: {\"sections\":[{\"title\":string,\"body\":string}]} with 4-6 sections " +
    "(for example blush placement, brow shape, hair volume and parting, glasses, earrings, what to play down). " +
    "Each body is 2-3 sentences, direct, second person, no preamble.";
  const context = [
    `Face shape: ${shape}.`,
    skinType && `Skin type: ${skinType}.`,
    hairDensity && `Hair density: ${hairDensity}.`,
    preferences && `Preferences: ${preferences}.`,
  ].filter(Boolean).join(" ");
  let sections;
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.LLM_API_KEY}` },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: system }, { role: "user", content: context }],
        response_format: { type: "json_object" },
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) return json({ error: "llm_unavailable", detail: `the writing service answered ${res.status}` }, 502);
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content ?? "";
    const parsed = JSON.parse(content.replace(/^```(?:json)?|```$/g, "").trim());
    sections = Array.isArray(parsed?.sections)
      ? parsed.sections.filter((s) => s && typeof s.title === "string" && typeof s.body === "string").slice(0, 8)
      : null;
    if (!sections?.length) throw new Error("empty");
  } catch (e) {
    if (String(e?.name) === "TimeoutError") return json({ error: "llm_timeout", detail: "the writing service took too long; try again" }, 504);
    return json({ error: "llm_response", detail: "the writing service returned something unreadable" }, 502);
  }

  const reportId = `r_${globalThis.crypto?.randomUUID?.().slice(0, 12) ?? Date.now().toString(36)}`;
  const requestJson = JSON.stringify({ quiz_result: shape, skin_type: skinType, hair_density: hairDensity, preferences });
  await db.prepare("INSERT INTO reports (id, user_id, visitor_id, quiz_result, request_json, sections_json, created_at) VALUES (?,NULL,?,?,?,?,?)")
    .bind(reportId, visitor, shape, requestJson, JSON.stringify(sections), new Date().toISOString())
    .run();
  await bumpCounter(db, visitor, null, period);
  const remaining = Math.max(0, 1 - (used + 1));
  return json({ report_id: reportId, sections, remaining }, 200, { "Set-Cookie": visitorCookie(visitor) });
}

async function reportUsage(request, env) {
  const visitor = visitorId(request);
  const db = env.DB;
  const used = db ? await readCounter(db, visitor, null, today()) : 0;
  return json(
    { used_today: used, used_this_period: used, remaining: Math.max(0, 1 - used), resets: `${today()}T23:59:59Z`, tier: "anonymous" },
    200,
    { "Set-Cookie": visitorCookie(visitor) },
  );
}

async function payPlan(env, request) {
  const visitor = visitorId(request);
  // Contracts of the pricing page (content/pricing.json): the quiz itself is
  // free for everyone; the plans are report allowances.
  return json(
    {
      tier: "free",
      allowances: { anonymous_daily: 1, free_monthly: 30, pro_monthly: 100, studio_monthly: 400, pack_once: 50 },
      signed_in: false,
    },
    200,
    { "Set-Cookie": visitorCookie(visitor) },
  );
}

async function contact(request, env) {
  const db = env.DB;
  if (!db) return json({ error: "db_unavailable", detail: "the site's database is not bound yet" }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "invalid_input", detail: "body must be JSON" }, 400); }
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 2)
    return json({ error: "invalid_input", detail: "an email for the reply and a message are required" }, 400);
  if (!burstOk(clientIp(request), "contact", 2))
    return json({ error: "rate_limited", detail: "please wait a minute before sending another message" }, 429);
  const ip = clientIp(request);
  await db.prepare("INSERT INTO shipsite_contact_messages (id, email, message, meta_json, created_at) VALUES (?,?,?,?,?)")
    .bind(`msg_${[...globalThis.crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("")}`, email, message.slice(0, 5000),
      JSON.stringify({ ip, name: typeof body?.name === "string" ? body.name.slice(0, 200) : "", email, message: message.slice(0, 5000), path: String(body?.path ?? "").slice(0, 200) }), new Date().toISOString())
    .run();
  return json({ ok: true, detail: "Your message was stored. The site's owner reads it from their inbox." }, 200);
}

// Aggregate analytics events. No identifiers in aggregate mode; the kit's
// {name, path, props, sid} is accepted even with an empty sid.
const BLOCKED_EVENT_NAMES = /purchase|refund|checkout_started|trial_task|webhook/i;
async function events(request, env) {
  const db = env.DB;
  if (!db) return json({ ok: false, error: "db_unavailable" }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "invalid_input", detail: "body must be JSON" }, 400); }
  const name = typeof body?.name === "string" ? body.name.slice(0, 80) : "";
  if (!name) return json({ error: "invalid_input", detail: "name is required" }, 400);
  if (BLOCKED_EVENT_NAMES.test(name)) return json({ error: "rejected", detail: "this name is not accepted at public ingestion" }, 400);
  const sid = typeof body?.sid === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(body.sid) ? body.sid : null;
  const props = body?.props && typeof body.props === "object" ? body.props : {};
  const safeProps = {};
  for (const [k, v] of Object.entries(props)) {
    if (["sid", "attempt_id", "checkout", "order", "email"].includes(k)) continue;
    if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") safeProps[k.slice(0, 40)] = v;
  }
  safeProps.site_version_id = versionId(env);
  const idBytes = globalThis.crypto?.getRandomValues?.(new Uint8Array(8));
  const eventId = `evt_${idBytes ? [...idBytes].map((b) => b.toString(16).padStart(2, "0")).join("") : Date.now().toString(16).padStart(16, "0").slice(-16)}`;
  await db.prepare("INSERT INTO shipsite_events (id, name, path, props, sid, site_version_id, occurred_at) VALUES (?,?,?,?,?,?,?)")
    .bind(eventId, name,
      String(body?.path ?? "").slice(0, 300), JSON.stringify(safeProps).slice(0, 2000), sid, versionId(env), new Date().toISOString())
    .run();
  return json({ ok: true }, 200);
}

// A friendly page for any /api address a visitor opens by hand.
function apiLanding(url) {
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Face Shape Test</title>` +
    `<body style="font-family:system-ui,sans-serif;background:#F9EFEA;color:#33131F;margin:0;display:grid;place-items:center;min-height:100vh">` +
    `<main style="max-width:32rem;padding:2rem;text-align:center">` +
    `<h1 style="font-size:1.4rem">This address is part of Face Shape Test's plumbing.</h1>` +
    `<p>There is nothing to read here. <a href="${new URL("/", url).href}" style="color:#B01E4B">Take the face shape test</a> — it is free and takes about two minutes.</p>` +
    `</main></body></html>`,
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );
}

export async function handleApi(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method.toUpperCase();

  if (path === "/api/report/generate" && method === "POST") return generateReport(request, env);
  if (path === "/api/report/usage" && method === "GET") return reportUsage(request, env);
  if (path === "/api/pay/plan" && method === "GET") return payPlan(env, request);
  if (path === "/api/_site/contact" && method === "POST") return contact(request, env);
  if (path === "/api/_site/events" && method === "POST") return events(request, env);

  // Sign-in: not configured until the owner's Google client lands on the
  // Worker. Browsers are sent back to the quiz with a readable note in the
  // query string; scripts get 409.
  if (path.startsWith("/api/auth/")) {
    const ready = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
    if (path === "/api/auth/config") return json({ sign_in_ready: ready, provider: "google" }, 200);
    const browser = wantsHtml(request) || !String(request.headers.get("Accept") ?? "").includes("application/json");
    if (path === "/api/auth/google/start" || path === "/api/auth/google") {
      if (ready) return json({ error: "not_implemented", detail: "google sign-in callback not wired yet" }, 500);
      if (browser) return Response.redirect(`${url.origin}/?sign_in=google_auth_not_configured`, 302);
      return json({ error: "auth_not_configured", detail: "GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET are not on this Worker yet" }, 409);
    }
    return json({ error: "auth_not_configured", detail: "sign-in is not set up on this site yet" }, 409);
  }

  // Payments: not connected (free-first launch). No side effects, no products.
  if (path.startsWith("/api/pay/")) {
    if (path === "/api/pay/checkout") {
      if (method === "GET") return Response.redirect(`${url.origin}/pricing/?payments=not-set-up`, 302);
      return json({ error: "payments_not_set_up", detail: "checkout is not connected on this site yet" }, 400);
    }
    if (path === "/api/pay/webhook") return json({ ok: true, detail: "payments are not set up; nothing recorded" }, 200);
    if (method === "GET") return Response.redirect(`${url.origin}/pricing/?payments=not-set-up`, 302);
    return json({ error: "payments_not_set_up", detail: "checkout is not connected on this site yet" }, 400);
  }

  if (method === "GET") return apiLanding(url);
  return json({ error: "not_found", detail: "no such route" }, 404);
}
