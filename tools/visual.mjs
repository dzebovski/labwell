#!/usr/bin/env node
/**
 * Pixel guard for CSS refactoring: full-page screenshots of one page per template, compared pixel by pixel.
 * Uses a local Chrome in headless mode with a temporary profile, Node's own WebSocket, and sharp (already a devDependency).
 *
 *   node tools/visual.mjs take http://localhost:3123 shots-before
 *   node tools/visual.mjs take http://localhost:3123 shots-after
 *   node tools/visual.mjs diff shots-before shots-after      exit code 1 and {name}.diff.png when pixels differ
 *
 * The browser: CHROME=/path, else the newest one in Playwright's cache, else an installed Chrome. Take both sets
 * with the same one. A run stops by itself after LIMIT_SECONDS (default 120) and always closes its browser.
 * The computer must stay awake: closing the lid freezes the browser, and the run then ends with that message.
 *
 * In about one run of fifteen a photo on the home page differs by a few hundred pixels (390 or 768 px wide): take the
 * second set again before looking for the cause of such a difference.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";

const PAGES = [
  "/uk", "/en", "/uk/clinical-directions", "/uk/clinical-directions/immunoassay", "/uk/brands", "/uk/brands/snibe",
  "/uk/products/maglumi-x8", "/uk/products/d-100-reagents", "/uk/products/id-card-equipment", "/uk/products/unity",
  "/uk/test-menus/snibe-clia-test-menu", "/uk/services", "/uk/about", "/uk/contacts", "/uk/privacy",
];
const WIDTHS = [390, 768, 1024, 1440];
const WORKERS = 4;
const TRIES = 3;
const SHOT_LIMIT = 20_000;
const RUN_LIMIT = Number(process.env.LIMIT_SECONDS ?? 120) * 1000;
const [command, first, second] = process.argv.slice(2);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function findBrowser() {
  if (process.env.CHROME) return process.env.CHROME;
  const caches = [path.join(homedir(), "Library/Caches/ms-playwright"), path.join(homedir(), ".cache/ms-playwright")];
  const cached = ["chromium_headless_shell-", "chromium-"].flatMap((prefix) =>
    caches.filter((dir) => existsSync(dir)).flatMap((dir) =>
      readdirSync(dir)
        .filter((name) => name.startsWith(prefix))
        .sort((a, b) => Number(b.slice(prefix.length)) - Number(a.slice(prefix.length)))
        .flatMap((name) => readdirSync(path.join(dir, name)).filter((folder) => folder.startsWith("chrome-")).map((folder) => path.join(dir, name, folder)))
        .flatMap((dir) => ["chrome-headless-shell", "Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing", "Chromium.app/Contents/MacOS/Chromium", "chrome"].map((file) => path.join(dir, file))),
    ),
  );
  const installed = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"];
  const found = [...cached, ...installed].find((file) => existsSync(file));
  if (!found) throw new Error("no Chrome found: set CHROME=/path/to/chrome");
  return found;
}

/** A browser of our own. `closed` rejects when it dies, so that nothing waits for an answer that cannot come. */
async function launch() {
  const profile = mkdtempSync(path.join(tmpdir(), "labwell-shots-"));
  const chrome = spawn(findBrowser(), ["--headless", "--hide-scrollbars", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
  const exited = new Promise((resolve) => { chrome.once("exit", resolve); chrome.once("error", resolve); });
  const close = async () => {
    chrome.kill("SIGKILL");
    await exited;
    rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  };
  try {
    const portFile = path.join(profile, "DevToolsActivePort");
    const ready = () => existsSync(portFile) && readFileSync(portFile, "utf8").includes("\n");
    for (let i = 0; i < 150 && !ready(); i++) await sleep(100);
    if (!ready()) throw new Error("the browser did not start");
    const [port, endpoint] = readFileSync(portFile, "utf8").split("\n");
    const socket = new WebSocket(`ws://127.0.0.1:${port}${endpoint}`);
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = () => reject(new Error("no connection to the browser")); });
    const closed = new Promise((_, reject) => { socket.onclose = () => reject(new Error("the browser closed")); });
    closed.catch(() => {});
    const waiting = new Map();
    let id = 0;
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      const call = waiting.get(message.id);
      if (!call) return;
      waiting.delete(message.id);
      if (message.error) call.reject(new Error(message.error.message)); else call.resolve(message.result);
    };
    const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
      waiting.set(++id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });
    return { send, closed, close };
  } catch (error) {
    await close();
    throw error;
  }
}

/**
 * One screenshot in a window of its own: nothing is left over from the page before, and a stuck one is simply closed.
 * A window and not a tab: Chrome draws no frames for background tabs, so requestAnimationFrame and image decoding
 * would wait there for ever.
 */
async function shoot(send, url, width, signal) {
  const { targetId } = await send("Target.createTarget", { url: "about:blank", newWindow: true });
  const closeWindow = () => void send("Target.closeTarget", { targetId }).catch(() => {});
  signal.addEventListener("abort", closeWindow);
  try {
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const call = (method, params) => { signal.throwIfAborted(); return send(method, params, sessionId); };
    const evaluate = async (expression) => (await call("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.value;
    const size = (height) => call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
    // With a cache Chrome may reuse a larger copy of an image from another width, and its pixels differ slightly.
    await call("Network.enable");
    await call("Network.setCacheDisabled", { cacheDisabled: true });
    await call("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    /** Opens the page and waits until everything is decoded and the fonts are ready; returns its full height. */
    const open = async () => {
      const { errorText } = await call("Page.navigate", { url });
      if (errorText) throw new Error(errorText);
      const loaded = `!window.seen && document.readyState === "complete" && location.pathname === ${JSON.stringify(new URL(url).pathname)}`;
      while (!(await evaluate(loaded).catch(() => false))) { signal.throwIfAborted(); await sleep(50); }
      return evaluate(`(async () => {
        window.seen = true;
        // Lazy images load when asked for.
        for (const image of document.images) image.loading = "eager";
        await Promise.all([...document.images].filter((image) => image.offsetParent).map((image) => image.decode().catch(() => {})));
        await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return document.documentElement.scrollHeight;
      })()`);
    };
    // Resizing a painted page changes a few pixels of scaled photos at random: measure first, then open it at full height.
    await size(900);
    await size(await open());
    await open();
    // A photo painted while it was still loading keeps those pixels: paint everything once more, now that all is there.
    await evaluate(`(async () => {
      const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      document.body.style.display = "none";
      await frames();
      document.body.style.display = "";
      await frames();
    })()`);
    // Images are painted in several passes: shoot until two shots in a row are the same.
    let data = "";
    for (let i = 0; i < 8; i++) {
      const shot = (await call("Page.captureScreenshot", { format: "png" })).data;
      if (shot === data) break;
      data = shot;
      await sleep(150);
    }
    return Buffer.from(data, "base64");
  } finally {
    signal.removeEventListener("abort", closeWindow);
    closeWindow();
  }
}

async function take(base, out) {
  const started = Date.now();
  const { send, closed, close } = await launch();
  // Ctrl+C and `kill` must not leave the browser running.
  for (const name of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(name, () => void close().finally(() => process.exit(1)));
  // Timers stand still while the computer sleeps, so a gap between two ticks means that it slept.
  let tick = Date.now();
  let watch;
  const stopped = new Promise((_, reject) => {
    watch = setInterval(() => {
      const now = Date.now();
      if (now - tick > 10_000) reject(new Error(`the computer slept for ${Math.round((now - tick) / 1000)} s during the run: keep it awake and take the set again`));
      else if (now - started > RUN_LIMIT) reject(new Error(`not finished after ${RUN_LIMIT / 1000} s`));
      tick = now;
    }, 500);
  });
  try {
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out, { recursive: true });
    writeFileSync(path.join(out, "browser.txt"), (await send("Browser.getVersion")).product);
    const jobs = PAGES.flatMap((page) => WIDTHS.map((width) => ({ page, width, tries: 0 })));
    const worker = async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) {
        const { page, width } = job;
        const limit = new AbortController();
        const timer = setTimeout(() => limit.abort(new Error("timeout")), SHOT_LIMIT);
        const late = new Promise((_, reject) => limit.signal.addEventListener("abort", () => reject(limit.signal.reason)));
        try {
          const png = await Promise.race([shoot(send, base + page, width, limit.signal), late]);
          writeFileSync(path.join(out, `${page.slice(1).replaceAll("/", "_")}-${width}.png`), png);
        } catch (error) {
          if (++job.tries >= TRIES) throw new Error(`${page} at ${width}px: ${error.message}`, { cause: error });
          console.warn(`${page} at ${width}px: ${error.message}, trying again`);
          jobs.push(job);
        } finally {
          clearTimeout(timer);
        }
      }
    };
    await Promise.race([Promise.all(Array.from({ length: WORKERS }, worker)), closed, stopped]);
  } finally {
    clearInterval(watch);
    await close();
  }
  console.log(`${PAGES.length * WIDTHS.length} screenshots in ${Math.round((Date.now() - started) / 1000)} s → ${out}`);
}

async function diff(before, after) {
  const { default: sharp } = await import("sharp");
  const browsers = [before, after].map((dir) => readFileSync(path.join(dir, "browser.txt"), "utf8"));
  if (browsers[0] !== browsers[1]) console.warn(`different browsers, small differences are expected: ${browsers.join(" / ")}`);
  const shots = (dir) => readdirSync(dir).filter((name) => name.endsWith(".png") && !name.endsWith(".diff.png"));
  let bad = 0;
  for (const name of new Set([...shots(before), ...shots(after)])) {
    if (!existsSync(path.join(before, name)) || !existsSync(path.join(after, name))) { bad++; console.log(`${name}: only in one folder`); continue; }
    const [a, b] = await Promise.all([before, after].map((dir) => sharp(path.join(dir, name)).removeAlpha().raw().toBuffer({ resolveWithObject: true })));
    if (a.info.height !== b.info.height) { bad++; console.log(`${name}: height ${a.info.height} → ${b.info.height}`); continue; }
    let count = 0;
    let top = 0;
    const marked = Buffer.from(b.data);
    for (let i = 0; i < a.data.length; i += 3) {
      const delta = Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]);
      if (delta <= 24) continue;
      if (!count++) top = Math.floor(i / 3 / a.info.width);
      marked.set([255, 0, 0], i);
    }
    if (!count) continue;
    bad++;
    console.log(`${name}: ${count} px differ, first at y=${top}`);
    await sharp(marked, { raw: a.info }).png().toFile(path.join(after, name.replace(".png", ".diff.png")));
  }
  console.log(bad ? `${bad} screenshot(s) differ` : "all screenshots are the same");
  process.exitCode = bad ? 1 : 0;
}

if (command === "take" && second) {
  await take(first.replace(/\/$/, ""), second).catch((error) => { console.error(`stopped: ${error.message}`); process.exit(1); });
} else if (command === "diff" && second) await diff(first, second);
else { console.error("usage: node tools/visual.mjs take <base-url> <dir> | diff <before> <after>"); process.exitCode = 2; }
