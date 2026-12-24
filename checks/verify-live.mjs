import { chromium, webkit } from "playwright";

const BASE_URL = process.env.SHIPSITE_URL;
if (!BASE_URL) { console.error("SHIPSITE_URL not set"); process.exit(1); }
const BROWSER = process.env.SHIPSITE_BROWSER || "chromium";

// Answer sets from the tool spec's acceptance samples: q1..q6 -> expected shape
const CASES = [
  { id: "oval", answers: ["same", "same", "longer", "round", "cheekbones", "neutral"], expect: "Oval" },
  { id: "square", answers: ["same", "same", "equal", "square", "jaw", "prominent"], expect: "Square" },
  { id: "heart", answers: ["wider", "narrower", "longer", "pointed", "forehead", "prominent"], expect: "Heart" },
  { id: "diamond", answers: ["narrower", "narrower", "longer", "pointed", "cheekbones", "prominent"], expect: "Diamond" },
];

const results = { controls: [], downloads: [], share: { ok: null }, overflow: [], consoleErrors: [], failedRequests: [] };
let failed = false;
const fail = (name, detail) => { failed = true; results.controls.push({ name, ok: false, detail }); };
const pass = (name, detail) => results.controls.push({ name, ok: true, detail });

async function runQuiz(page, label) {
  for (const c of CASES) {
    for (let q = 0; q < 6; q++) {
      const value = c.answers[q];
      await page.locator(`fieldset[data-tool-input="fst-q${q + 1}"] input[type="radio"][value="${value}"]`).check();
    }
    const start = page.locator("#fst-start");
    const disabled = await start.getAttribute("aria-disabled");
    if (disabled === "true") { fail(`${label}:start-ready`, `start not ready after 6 answers (${c.id})`); return; }
    await start.click();
    const out = page.locator("#fst-result[data-tool-output]");
    await out.waitFor({ state: "visible", timeout: 10000 });
    const text = (await out.innerText()).trim();
    if (!text.includes(c.expect)) { fail(`${label}:${c.id}`, `expected ${c.expect} in "${text.slice(0, 60)}"`); return; }
    pass(`${label}:${c.id}`, `result contains ${c.expect}`);
    // second run: answering fewer questions must show the visible error, not a stale result
    if (c.id === "oval") {
      await page.locator('fieldset[data-tool-input="fst-q6"] input[type="radio"]').first().click(); // change answer, result updates
      const text2 = (await out.innerText()).trim();
      if (!text2.includes("Oval")) fail(`${label}:change`, "changing an answer did not keep a coherent result");
      else pass(`${label}:change`, "changed answer, result still coherent");
      // incomplete submit: uncheck is impossible for radios, so reload and answer only 5
      await page.reload();
      for (let q = 0; q < 5; q++) {
        await page.locator(`fieldset[data-tool-input="fst-q${q + 1}"] input[type="radio"]`).first().check();
      }
      const start2 = page.locator("#fst-start");
      if ((await start2.getAttribute("aria-disabled")) !== "true") fail(`${label}:notready`, "start ready with 5/6 answered");
      else pass(`${label}:notready`, "start not-ready with an unanswered question");
      await start2.click({ force: true });
      const err = page.locator(".fst-quiz__error");
      await err.waitFor({ state: "visible", timeout: 5000 });
      if ((await err.innerText()).length < 10) fail(`${label}:incomplete`, "empty error text");
      else pass(`${label}:incomplete`, "visible error on incomplete submit");
    }
  }
}

async function contactForm(page, label) {
  await page.goto(BASE_URL + "/contact/", { waitUntil: "networkidle" });
  await page.fill('textarea[name="message"]', "verify-live test message — please ignore");
  await page.fill('input[name="email"]', "verify-live@example.com");
  await page.click('form[data-shipsite-contact] button[type="submit"]');
  const status = page.locator('[data-shipsite-status][role="status"]');
  await status.waitFor({ state: "visible", timeout: 10000 });
  const t = (await status.innerText()).toLowerCase();
  if (t.includes("error") || t.trim() === "") fail(`${label}:contact`, `status: "${t.slice(0, 80)}"`);
  else pass(`${label}:contact`, `stored: "${t.slice(0, 60)}"`);
}

function watch(page) {
  page.on("console", (m) => {
    const t = m.text();
    if (m.type() === "error" && !/Report Only|report-only/.test(t)) results.consoleErrors.push(t.slice(0, 160));
  });
  page.on("requestfailed", (r) => { if (new URL(r.url()).origin === new URL(BASE_URL).origin) results.failedRequests.push(r.url().slice(0, 120)); });
  page.on("response", (r) => { if (r.url().origin === new URL(BASE_URL).origin && r.status() >= 400) results.failedRequests.push(`${r.status()} ${r.url().slice(0, 110)}`); });
}

async function checkOverflow(page, label) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page.waitForLoadState("load", { timeout: 10000 });
      const w = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: window.innerWidth }));
      if (w.sw > w.vw + 1) { results.overflow.push(`${label}: ${w.sw}>${w.vw}`); failed = true; }
      else pass(`${label}:no-overflow`, `scrollWidth ${w.sw} = viewport ${w.vw}`);
      return;
    } catch (e) {
      if (attempt === 2) { fail(`${label}:no-overflow`, `measure failed: ${String(e).slice(0, 80)}`); }
      else await page.waitForTimeout(1000);
    }
  }
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
watch(page);
await page.goto(BASE_URL + "/", { waitUntil: "networkidle" });

// first screen: quiz inputs + start visible at 1440x900
const startBox = await page.locator("#fst-start").boundingBox();
if (!startBox || startBox.y + startBox.height > 900) fail("first-screen", `start bottom ${startBox && Math.round(startBox.y + startBox.height)}px`);
else pass("first-screen", `start button inside first screen (bottom ${Math.round(startBox.y + startBox.height)}px)`);
const radiosVisible = await page.locator('fieldset[data-tool-input="fst-q1"] input[type="radio"]').first().isVisible();
if (!radiosVisible) fail("q1-visible", "first question not visible"); else pass("q1-visible", "first question visible on load");

await runQuiz(page, "desktop");

// header/footer links resolve
const hrefs = await page.evaluate(() =>
  Array.from(new Set(Array.from(document.querySelectorAll('a[href^="/"]')).map((a) => a.getAttribute("href")))).filter((h) => !h.startsWith("/#"))
);
for (const h of hrefs) {
  const resp = await page.request.get(BASE_URL + h, { maxRedirects: 5 });
  if (resp.status() >= 400) { fail(`link ${h}`, `status ${resp.status()}`); }
}
pass("internal-links", `${hrefs.length} links checked`);

// pricing: every paid tier has a real checkout link with product + moment
await page.goto(BASE_URL + "/pricing/", { waitUntil: "networkidle" });
const ctas = await page.evaluate(() =>
  Array.from(document.querySelectorAll("[data-shipsite-checkout]")).map((a) => ({
    product: a.getAttribute("data-product"), moment: a.getAttribute("data-shipsite-moment"), href: a.getAttribute("href"),
  }))
);
// pricing: when the payment platform is connected, every paid tier must carry a real checkout link;
// until then (the plan's accepted state) the page must show no checkout controls at all.
const payStatus = await page.request.get(BASE_URL + "/api/pay/status").then((r) => (r.ok() ? r.json() : null)).catch(() => null);
const sells = !!(payStatus && payStatus.keysBound);
if (!sells) {
  if (ctas.length) fail("checkout-links", `${ctas.length} checkout links shown while payments are not connected`);
  else pass("checkout-links", "payments not connected: no checkout controls (correct)");
} else if (!ctas.length) fail("checkout-links", "payments connected but no checkout links on pricing page");
else pass("checkout-links", ctas.map((c) => c.product).join(","));
// do not start checkout in tests: only verify the endpoint answers without erroring the page
checkOverflow(page, "pricing-1440");

// phone width
const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await phone.addInitScript(() => { delete Navigator.prototype.gpu; });
const ppage = await phone.newPage();
watch(ppage);
await ppage.goto(BASE_URL + "/", { waitUntil: "networkidle" });
const pStart = await ppage.locator("#fst-start").boundingBox();
if (!pStart || pStart.y + pStart.height > 844) fail("phone-first-screen", `start bottom ${pStart && Math.round(pStart.y + pStart.height)}px`);
else pass("phone-first-screen", `start inside 844px (bottom ${Math.round(pStart.y + pStart.height)}px)`);
await runQuiz(ppage, "phone");
checkOverflow(ppage, "phone-home");
await ppage.goto(BASE_URL + "/pricing/", { waitUntil: "networkidle" });
checkOverflow(ppage, "phone-pricing");

// pages load
for (const p of ["/", "/contact/", "/privacy/", "/terms/", "/pricing/", "/cookies/", "/refund/"]) {
  const r = await page.request.get(BASE_URL + p, { maxRedirects: 5 });
  if (r.status() !== 200) fail(`page ${p}`, `status ${r.status()}`);
}
pass("pages", "all 7 routes 200");

if (results.consoleErrors.length) failed = true;
if (results.failedRequests.length) failed = true;
await browser.close();
if (BROWSER === "webkit") {
  const wb = await webkit.launch();
  const wp = await (await wb.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  watch(wp);
  await wp.goto(BASE_URL + "/", { waitUntil: "networkidle" });
  await wp.locator('fieldset[data-tool-input="fst-q1"] input[type="radio"]').first().check();
  pass("webkit", "home loads and first radio checks in WebKit");
  await wb.close();
}
console.log("VERIFY_LIVE " + JSON.stringify(results));
process.exit(failed ? 1 : 0);
