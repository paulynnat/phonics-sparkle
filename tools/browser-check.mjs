import { createServer } from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = await import("/tmp/pw/node_modules/playwright-core/index.mjs");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const shots = "/tmp/shots";
fs.mkdirSync(shots, { recursive: true });

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
  ".json": "application/json",
};

const server = createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  let rel = decodeURIComponent(url.pathname);
  if (rel === "/") rel = "/index.html";
  const file = path.join(root, path.normalize(rel));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404);
    res.end("not found");
    return;
  }
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}/`;
const errors = [];

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--autoplay-policy=no-user-gesture-required"],
});

function watch(page) {
  page.on("pageerror", (error) => errors.push(`pageerror ${error}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console ${msg.text()}`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
}

async function overflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

async function tinyTargets(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll(".btn, .nav button, .pic-card, .big-choice, .letter-key, .letter-hit, .tile")]
      .filter((el) => !el.hidden && el.getClientRects().length && !el.disabled)
      .map((el) => {
        const box = el.getBoundingClientRect();
        return {
          w: Math.round(box.width),
          h: Math.round(box.height),
          name: el.getAttribute("aria-label") || el.dataset.act || el.textContent.trim().slice(0, 40),
        };
      })
      .filter((box) => box.h < 48 || box.w < 44),
  );
}

const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
watch(page);

await page.goto(`${base}index.html`, { waitUntil: "networkidle" });
await page.waitForSelector("[data-screen=home]");
const homeKeys = await page.locator(".letter-key").count();
if (homeKeys !== 26) errors.push(`home keys ${homeKeys}`);
if ((await overflow(page)) > 1) errors.push(`home overflow ${await overflow(page)}`);
const tinyHome = await tinyTargets(page);
if (tinyHome.length) errors.push(`tiny home ${JSON.stringify(tinyHome)}`);
await page.screenshot({ path: path.join(shots, "home.png"), fullPage: true });

await page.evaluate(() => {
  window.__tts = false;
  window.speechSynthesis = {
    speak() {
      window.__tts = true;
    },
    cancel() {},
    getVoices() {
      return [];
    },
  };
});
await page.locator("[data-act=welcome]").click();
await page.waitForFunction(() => document.documentElement.dataset.audio === "playing", null, { timeout: 4000 });
const tts = await page.evaluate(() => window.__tts);
if (tts) errors.push("welcome used speech synthesis");

await page.locator('[data-unit="2"]').click();
await page.waitForSelector('[data-screen=unit][data-unit="2"]');
if (!page.url().includes("book=prek&unit=2")) errors.push(`url ${page.url()}`);

const missed = [];
for (let n = 1; n <= 26; n += 1) {
  await page.goto(`${base}index.html?book=prek&unit=${n}`, { waitUntil: "networkidle" });
  await page.waitForSelector(`[data-screen=unit][data-unit="${n}"]`);
  const info = await page.evaluate(() => {
    const words = [...document.querySelectorAll(".word")].map((el) => el.textContent);
    const images = [...document.querySelectorAll(".pic-card img")].map((img) => ({
      ok: img.complete && img.naturalWidth > 0,
      src: img.getAttribute("src"),
    }));
    const grown = document.querySelector("[data-grown]");
    return {
      words,
      images,
      play: Boolean(document.querySelector("[data-act=play]")),
      grownHidden: Boolean(grown && grown.hidden),
      letter: document.querySelector(".letter-hit")?.textContent.replace(/\s+/g, "") || "",
    };
  });
  if (info.words.length !== 3 || info.images.length !== 3 || !info.play || !info.grownHidden) {
    missed.push(`${n} ${JSON.stringify(info)}`);
  }
  if (info.images.some((img) => !img.ok)) missed.push(`${n} image ${JSON.stringify(info.images)}`);
  if ((await overflow(page)) > 1) missed.push(`${n} overflow ${await overflow(page)}`);
}
if (missed.length) errors.push(`units ${missed.join(" | ")}`);

await page.setViewportSize({ width: 320, height: 700 });
await page.goto(`${base}index.html?book=prek&unit=11`, { waitUntil: "networkidle" });
await page.waitForSelector('[data-unit="11"]');
if ((await overflow(page)) > 1) errors.push(`narrow overflow ${await overflow(page)}`);
const tinyNarrow = await tinyTargets(page);
if (tinyNarrow.length) errors.push(`tiny narrow ${JSON.stringify(tinyNarrow)}`);
await page.screenshot({ path: path.join(shots, "unit-k.png"), fullPage: true });

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${base}index.html?book=prek&unit=1`, { waitUntil: "networkidle" });
await page.waitForSelector('[data-unit="1"]');
await page.screenshot({ path: path.join(shots, "unit-a.png"), fullPage: false });

await page.evaluate(() => {
  window.__tts = false;
  window.speechSynthesis = {
    speak() {
      window.__tts = true;
    },
    cancel() {},
    getVoices() {
      return [];
    },
  };
  window.__marks = [];
  const note = () => {
    const id = [...document.querySelectorAll(".is-speaking")].map((el) => el.dataset.say).join(",");
    const last = window.__marks[window.__marks.length - 1];
    if (id && (!last || last.id !== id)) window.__marks.push({ id, t: performance.now() });
  };
  new MutationObserver(note).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["class"] });
});
await page.locator("[data-act=play]").click();
await page.waitForFunction(() => {
  const grown = document.querySelector("[data-grown]");
  return grown && !grown.hidden;
}, null, { timeout: 25000 });
const marks = await page.evaluate(() => window.__marks);
const ids = marks.map((mark) => mark.id);
if (ids.join(",") !== "letter,word-0,word-1,word-2,prompt") errors.push(`order ${ids.join(",")}`);
for (let i = 1; i < marks.length; i += 1) {
  const gap = marks[i].t - marks[i - 1].t;
  if (gap < 1400) errors.push(`short pause ${marks[i - 1].id} to ${marks[i].id} ${Math.round(gap)}`);
}
await page.screenshot({ path: path.join(shots, "unit-a-after-prompt.png"), fullPage: false });

await page.locator("[data-act=nearly]").click();
await page.locator("[data-act=replay]").waitFor({ state: "visible", timeout: 8000 });
await page.locator("[data-act=got]").click();
await page.waitForFunction(() => document.documentElement.dataset.audio === "playing");

await page.locator("[data-act=hear-letter]").click();
await page.waitForSelector(".letter-hit.is-speaking", { timeout: 4000 });
await page.locator("[data-say=word-1]").click();
await page.waitForSelector('[data-say="word-1"].is-speaking', { timeout: 4000 });

await page.locator("[data-act=ask]").click();
await page.waitForSelector("[data-act=tile]", { timeout: 8000 });
await page.waitForFunction(() => {
  const nav = document.querySelector(".nav").getBoundingClientRect();
  const last = document.querySelector(".tiles").getBoundingClientRect();
  return last.height > 80 && nav.top - last.bottom >= 8;
}, null, { timeout: 4000 });
const tiles = await page.evaluate(() =>
  [...document.querySelectorAll("[data-act=tile]")].map((el) => ({
    letter: el.dataset.letter,
    glyph: el.textContent.trim(),
    w: Math.round(el.getBoundingClientRect().width),
    h: Math.round(el.getBoundingClientRect().height),
  })),
);
const letters = tiles.map((tile) => tile.letter).sort();
if (letters.join("") !== "AOT") errors.push(`tiles ${letters.join("")}`);
if (tiles.some((tile) => tile.w < 44 || tile.h < 48)) errors.push(`tiny tiles ${JSON.stringify(tiles)}`);
await page.screenshot({ path: path.join(shots, "find-a.png"), fullPage: false });

await page.locator('[data-letter="O"]').click();
await page.waitForFunction(() => document.querySelector('[data-letter="A"]') && !document.querySelector('[data-letter="A"]').disabled, null, { timeout: 8000 });
await page.locator('[data-letter="A"]').click();
await page.waitForSelector(".tile.is-sparkle", { timeout: 8000 });
await page.waitForFunction(() => document.querySelector("[data-act=ask]").textContent.trim() === "Again");
const again = await page.locator("[data-act=ask]").textContent();
if (again.trim() !== "Again") errors.push(`again label ${again}`);
await page.screenshot({ path: path.join(shots, "find-a-sparkle.png"), fullPage: false });

const spoken = await page.evaluate(() => window.__tts === true);
if (spoken) errors.push("sequence used speech synthesis");

await page.setViewportSize({ width: 1024, height: 800 });
await page.goto(`${base}index.html?book=prek&unit=26`, { waitUntil: "networkidle" });
await page.waitForSelector('[data-unit="26"]');
const wide = await page.evaluate(() => {
  const shell = document.querySelector(".shell").getBoundingClientRect();
  return { shell: Math.round(shell.width), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
});
if (wide.shell > 480) errors.push(`shell wide ${wide.shell}`);
if (wide.overflow > 1) errors.push(`desktop overflow ${wide.overflow}`);
await page.screenshot({ path: path.join(shots, "unit-z-desktop.png"), fullPage: false });

const offline = await browser.newPage({ viewport: { width: 390, height: 844 } });
watch(offline);
await offline.goto(`${base}index.html?book=prek&unit=5`, { waitUntil: "networkidle" });
await offline.evaluate(() => navigator.serviceWorker.ready);
await offline.reload({ waitUntil: "networkidle" });
const controlled = await offline.evaluate(() => Boolean(navigator.serviceWorker.controller));
if (!controlled) errors.push("service worker did not control the page");
await offline.context().setOffline(true);
await offline.goto(`${base}index.html?book=prek&unit=8`, { waitUntil: "domcontentloaded" });
await offline.waitForSelector('[data-unit="8"]', { timeout: 8000 });
const offlineWords = await offline.locator(".word").allTextContents();
if (offlineWords.join(",") !== "Hat,Hen,Horse") errors.push(`offline words ${offlineWords.join(",")}`);
const offlineImages = await offline.evaluate(() =>
  [...document.querySelectorAll(".pic-card img")].every((img) => img.complete && img.naturalWidth > 0),
);
if (!offlineImages) errors.push("offline pictures did not load");

await browser.close();
await new Promise((resolve) => server.close(resolve));

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("browser check ok");
