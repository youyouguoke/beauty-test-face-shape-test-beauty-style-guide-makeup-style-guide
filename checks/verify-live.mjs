import { chromium, webkit } from "playwright";

const BASE_URL = process.env.SHIPSITE_URL;
if (!BASE_URL) {
  console.error("SHIPSITE_URL not set");
  process.exit(1);
}
const BROWSER = process.env.SHIPSITE_BROWSER || "chromium";

const results = {
  controls: [],
  downloads: [],
  overflow: [],
  consoleErrors: [],
  failedRequests: [],
};
let failed = false;
const fail = (name, detail) => {
  failed = true;
  results.controls.push({ name, ok: false, detail: String(detail).slice(0, 140) });
};
const pass = (name, detail) => results.controls.push({ name, ok: true, detail: String(detail).slice(0, 140) });

function watch(page) {
  page.on("console", (m) => {
    const t = m.text();
    if (m.type() === "error" && !/Report Only|report-only/.test(t)) results.consoleErrors.push(t.slice(0, 160));
  });
  page.on("requestfailed", (r) => {
    try {
      if (new URL(r.url()).origin === new URL(BASE_URL).origin) results.failedRequests.push(r.url().slice(0, 120));
    } catch { /* ignore */ }
  });
  page.on("response", (r) => {
    try {
      if (new URL(r.url()).origin === new URL(BASE_URL).origin && r.status() >= 400) {
        results.failedRequests.push(`${r.status()} ${r.url().slice(0, 110)}`);
      }
    } catch { /* ignore */ }
  });
}

async function checkOverflow(page, label) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page.waitForLoadState("load", { timeout: 10000 });
      const w = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        vw: window.innerWidth,
      }));
      if (w.sw > w.vw + 1) {
        results.overflow.push(`${label}: ${w.sw}>${w.vw}`);
        failed = true;
      } else pass(`${label}:no-overflow`, `scrollWidth ${w.sw} = viewport ${w.vw}`);
      return;
    } catch (e) {
      if (attempt === 2) fail(`${label}:no-overflow`, `measure failed: ${String(e).slice(0, 80)}`);
      else await page.waitForTimeout(1000);
    }
  }
}

async function runPhoto(page, label) {
  const start = page.locator("button[data-tool-primary]");
  await start.waitFor({ state: "visible", timeout: 15000 });
  const notReady = await start.getAttribute("aria-disabled");
  if (notReady !== "true") fail(`${label}:notready`, "start was ready before a photo");
  else pass(`${label}:notready`, "start not-ready until a photo is chosen");

  const sample = page.locator("[data-demo-sample]");
  await sample.click();
  await page.locator("img[alt='Sample front-facing photo']").waitFor({ state: "visible", timeout: 10000 });
  const readyLabel = (await start.innerText()).trim();
  if (/add a front/i.test(readyLabel)) fail(`${label}:ready-label`, `label still waiting: ${readyLabel}`);
  else pass(`${label}:ready-label`, readyLabel);

  await start.click();
  const out = page.locator("[data-tool-output]");
  await out.waitFor({ state: "visible", timeout: 90000 });
  const text = (await out.innerText()).trim();
  if (!/oval|round|square|heart|oblong|diamond/i.test(text)) {
    fail(`${label}:result`, `no shape in "${text.slice(0, 80)}"`);
    return;
  }
  pass(`${label}:result`, text.split("\n").slice(0, 3).join(" / "));

  const downloadPromise = page.waitForEvent("download", { timeout: 15000 });
  await page.locator(".fst-download").click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const buf = Buffer.concat(chunks);
  const head = buf.slice(0, 12).toString("utf8");
  if (buf.length < 20 || !head.includes("Face shape")) {
    fail(`${label}:download`, `bytes ${buf.length} head ${JSON.stringify(head)}`);
  } else {
    results.downloads.push({ name: "txt", ok: true, type: "text/plain", bytes: buf.length });
    pass(`${label}:download`, `${buf.length} bytes, starts "${head.slice(0, 20)}"`);
  }

  await page.locator("button", { hasText: "Zoom in" }).click();
  pass(`${label}:zoom`, "zoom in clicked");
  await page.locator("button", { hasText: "Replace photo" }).click();
  const after = await start.getAttribute("aria-disabled");
  if (after !== "true") fail(`${label}:replace`, "start still ready after replace");
  else pass(`${label}:replace`, "replace clears the photo and returns not-ready");
}

async function contactForm(page, label) {
  await page.goto(BASE_URL + "/contact/", { waitUntil: "domcontentloaded" });
  await page.fill('textarea[name="message"]', "verify-live test message — please ignore");
  await page.fill('input[name="email"]', "verify-live@example.com");
  await page.click('form[data-shipsite-contact] button[type="submit"]');
  const status = page.locator('[data-shipsite-status][role="status"]');
  await status.waitFor({ state: "visible", timeout: 15000 });
  const t = (await status.innerText()).toLowerCase();
  if (t.includes("error") || t.trim() === "") fail(`${label}:contact`, `status: "${t.slice(0, 80)}"`);
  else pass(`${label}:contact`, `stored: "${t.slice(0, 60)}"`);
}

const launcher = BROWSER === "webkit" ? webkit : chromium;
const browser = await launcher.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
watch(page);
await page.goto(BASE_URL + "/", { waitUntil: "domcontentloaded" });

const startBox = await page.locator("button[data-tool-primary]").boundingBox();
if (!startBox || startBox.y + startBox.height > 900) {
  fail("first-screen", `start bottom ${startBox && Math.round(startBox.y + startBox.height)}px`);
} else {
  pass("first-screen", `start button inside first screen (bottom ${Math.round(startBox.y + startBox.height)}px)`);
}
const chooseVisible = await page.locator("text=Choose a front-facing photo").first().isVisible();
if (!chooseVisible) fail("choose-visible", "choose-photo control not visible");
else pass("choose-visible", "choose a front-facing photo visible on load");

await runPhoto(page, "desktop");
await checkOverflow(page, "home-1440");

const hrefs = await page.evaluate(() =>
  Array.from(new Set(Array.from(document.querySelectorAll('a[href^="/"]')).map((a) => a.getAttribute("href"))))
    .filter((h) => h && !h.startsWith("/#") && !h.startsWith("/api/"))
);
for (const h of hrefs) {
  const resp = await page.request.get(BASE_URL + h, { maxRedirects: 5 });
  if (resp.status() >= 400) fail(`link ${h}`, `status ${resp.status()}`);
}
pass("internal-links", `${hrefs.length} links checked`);

await page.goto(BASE_URL + "/pricing/", { waitUntil: "domcontentloaded" });
const ctas = await page.evaluate(() =>
  Array.from(document.querySelectorAll("[data-shipsite-checkout]")).map((a) => ({
    product: a.getAttribute("data-product"),
    href: a.getAttribute("href"),
  }))
);
const payStatus = await page.request.get(BASE_URL + "/api/pay/status").then((r) => (r.ok() ? r.json() : null)).catch(() => null);
const sells = !!(payStatus && payStatus.keysBound);
if (!sells) {
  if (ctas.length) fail("checkout-links", `${ctas.length} checkout links shown while payments are not connected`);
  else pass("checkout-links", "payments not connected: no checkout controls (correct)");
} else if (!ctas.length) fail("checkout-links", "payments connected but no checkout links on pricing page");
else pass("checkout-links", ctas.map((c) => c.product).join(","));
await checkOverflow(page, "pricing-1440");

if (BROWSER === "chromium") {
  await contactForm(page, "desktop");
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await phone.addInitScript(() => { delete Navigator.prototype.gpu; });
  const ppage = await phone.newPage();
  watch(ppage);
  await ppage.goto(BASE_URL + "/", { waitUntil: "domcontentloaded" });
  const pStart = await ppage.locator("button[data-tool-primary]").boundingBox();
  if (!pStart || pStart.y + pStart.height > 844) {
    fail("phone-first-screen", `start bottom ${pStart && Math.round(pStart.y + pStart.height)}px`);
  } else {
    pass("phone-first-screen", `start inside 844px (bottom ${Math.round(pStart.y + pStart.height)}px)`);
  }
  await runPhoto(ppage, "phone");
  await checkOverflow(ppage, "phone-home");
  await ppage.goto(BASE_URL + "/pricing/", { waitUntil: "domcontentloaded" });
  await checkOverflow(ppage, "phone-pricing");
  await phone.close();
}

const pages = [
  "/",
  "/contact/",
  "/privacy/",
  "/terms/",
  "/pricing/",
  "/cookies/",
  "/refund/",
  "/makeup-for-your-face-shape/",
  "/face-shapes-explained/",
  "/how-to-determine-your-face-shape/",
];
for (const p of pages) {
  const r = await page.request.get(BASE_URL + p, { maxRedirects: 5 });
  if (r.status() !== 200) fail(`page ${p}`, `status ${r.status()}`);
}
pass("pages", `all ${pages.length} routes 200`);

if (results.consoleErrors.length) failed = true;
if (results.failedRequests.length) failed = true;
await browser.close();
console.log("VERIFY_LIVE " + JSON.stringify(results));
process.exit(failed ? 1 : 0);
