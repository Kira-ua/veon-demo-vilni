// E2E checks of the key scenarios on a running site (dev or preview).
// Usage: node tests/e2e.mjs [url]   (default http://localhost:4321/)
// Playwright comes from the studio tools (~/.veon/tools), nothing is installed in the project.
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const url = process.argv[2] || "http://localhost:4321/";
let env = {};
try { env = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".veon", "env.json"), "utf8")); } catch {}
const toolsDir = env.playwright_dir || path.join(os.homedir(), ".veon", "tools");
const require = createRequire(path.join(toolsDir, "package.json"));
const { chromium } = require("playwright");

const results = [];
const check = (name, ok, info = "") => { results.push({ name, ok, info }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${info ? "  " + info : ""}`); };

const browser = await chromium.launch(env.chrome_path ? { executablePath: env.chrome_path } : {});
try {
  // 1. No horizontal scroll and key elements inside the screen at every width.
  for (const width of [320, 375, 390, 768, 1024, 1280, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 844 } });
    await page.goto(url, { waitUntil: "networkidle" });
    const m = await page.evaluate(() => {
      const de = document.documentElement;
      const out = [];
      for (const sel of [".hdr__cta", "h1", ".hero__cta", ".hdr__logo"]) {
        const el = document.querySelector(sel);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.width && (r.left < -1 || r.right > de.clientWidth + 1)) out.push(sel);
      }
      let wide = 0;
      document.querySelectorAll("body *").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width && r.right > de.clientWidth + 1 && !el.closest(".clubs, details:not([open]), .stair__cap, .future-link__note, astro-dev-toolbar")) wide++;
      });
      return { sw: de.scrollWidth, cw: de.clientWidth, out, wide };
    });
    check(`${width}px: no horizontal scroll`, m.sw <= m.cw && m.wide === 0, `scrollWidth ${m.sw} / ${m.cw}, overflowing ${m.wide}`);
    check(`${width}px: header CTA, logo, H1 and hero CTA inside the screen`, m.out.length === 0, m.out.join(", "));
    if (width === 390) {
      const fold = await page.evaluate(() => {
        const b = document.querySelector(".hero__cta").getBoundingClientRect();
        return b.bottom;
      });
      check("390px: hero «Долучитися» visible without scrolling", fold <= 844, `bottom ${Math.round(fold)}px`);
    }
    await page.close();
  }

  // 2. Scenario C1: hero step → #rivni with the level selected → campuses without the level are marked.
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(url, { waitUntil: "networkidle" });
    const h1 = await page.locator("main h1").innerText();
    check("H1 text", h1.replace(/\s+/g, " ").trim() === "Приватна школа повного дня у Львові — від садочка до старшої школи", h1);
    await page.click('.stair__link[data-level="serednia"]');
    await page.waitForTimeout(900);
    const st = await page.evaluate(() => ({
      checked: document.querySelector("#lvl-serednia").checked,
      none: [...document.querySelectorAll(".campus")].map((c) => getComputedStyle(c.querySelector(".campus__none")).visibility),
      hash: location.hash,
    }));
    check("Hero step selects level in #rivni", st.checked && st.hash === "#rivni", JSON.stringify(st));
    check("Level filter marks only Клепарівська as «немає» for Середня", st.none.join() === "visible,hidden,hidden", st.none.join());
    // 3. Header CTA → #kampusy → tel: links present.
    await page.click(".hdr__cta");
    await page.waitForFunction(() => Math.abs(document.getElementById("kampusy").getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop || "0")) < 4, null, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(300);
    const tels = await page.$$eval("#kampusy a[href^='tel:']", (a) => a.map((x) => x.getAttribute("href")));
    check("«Долучитися» leads to #kampusy with 4 phones", tels.length === 4, tels.join(" "));
    const mails = await page.$$eval("#kampusy a[href^='mailto:']", (a) => [...new Set(a.map((x) => x.getAttribute("href")))]);
    check("Campus e-mails", mails.length === 3, mails.join(" "));
    // 4. Scroll-spy marks Контакти.
    const spy = await page.$$eval(".hdr__nav a[aria-current='true']", (a) => a.map((x) => x.textContent));
    check("Scroll-spy marks «Контакти» after the jump", spy.length === 1 && spy[0] === "Контакти", spy.join());
    // 5. FutureLink: inactive, has note, no href.
    const fl = await page.$$eval(".future-link", (els) => els.map((e) => ({ href: e.getAttribute("href"), dis: e.getAttribute("aria-disabled") })));
    check("FutureLinks are inactive without href", fl.length > 10 && fl.every((f) => f.href === null && f.dis === "true"), `${fl.length} items`);
    // 6. No link to the client's current site.
    const bad = await page.$$eval("a[href]", (a) => a.map((x) => x.href).filter((h) => /(^|\.|\/\/)vilni\.school/i.test(new URL(h, location.href).hostname)));
    check("No links to vilni.school", bad.length === 0, bad.join(" "));
    await page.close();
  }

  // 7. Mobile menu: opens, shows phones, closes after a link.
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    await page.goto(url, { waitUntil: "networkidle" });
    await page.click(".menu__btn");
    const vis = await page.evaluate(() => {
      const ph = [...document.querySelectorAll(".menu__phones a")];
      return ph.length === 4 && ph.every((a) => { const r = a.getBoundingClientRect(); return r.bottom <= innerHeight && r.height >= 44; });
    });
    check("Mobile menu shows 4 phones without scrolling, zones ≥44px", vis);
    await page.click(".menu__links a[href='#vstup']");
    await page.waitForTimeout(600);
    const closed = await page.evaluate(() => !document.querySelector("[data-menu]").open && location.hash === "#vstup");
    check("Mobile menu closes after an anchor", closed);
    await page.close();
  }

  // 8. Reduced motion: animated parts are at their end state.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    const ok = await page.evaluate(() => [...document.querySelectorAll(".stair, .step, .day__line, .outside__fill")].every((el) => getComputedStyle(el).opacity === "1"));
    check("prefers-reduced-motion: content at end state", ok);
    await ctx.close();
  }

  // 9. Scripting off: everything visible.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: "load" });
    const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal], .stair, .campus")].filter((el) => getComputedStyle(el).opacity !== "1").length);
    check("No JS: content visible", hidden === 0, `${hidden} hidden`);
    await ctx.close();
  }
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
