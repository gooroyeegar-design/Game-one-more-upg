import { chromium } from "playwright";

const url = process.argv[2];
if (!url) throw new Error("Pass the deployed Pages URL as the first argument.");

const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl"]
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const pageErrors = [];
const badResponses = [];
const failedRequests = [];

page.on("pageerror", error => pageErrors.push(error.message));
page.on("response", response => {
  if (response.status() >= 400 && /\.(?:js|css|png|webp|svg|mp3|ttf)(?:\?|$)/i.test(response.url())) {
    badResponses.push({ status: response.status(), url: response.url() });
  }
});
page.on("requestfailed", request => failedRequests.push({ url: request.url(), error: request.failure()?.errorText }));

try {
  const response = await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
  if (!response || response.status() !== 200) throw new Error("Pages returned " + (response?.status() ?? "no response"));
  if (!/One More Upgrade/i.test(await page.title())) throw new Error("The deployed page title is not One More Upgrade.");
  await page.locator("#home-screen").waitFor({ state: "visible", timeout: 15000 });
  await page.locator("#play-guest").click();
  await page.locator("#player-name").fill("Web Test");
  await page.locator("#confirm-name").click();
  await page.locator("#start-game").click();
  await page.locator("#game canvas").waitFor({ state: "visible", timeout: 30000 });
  await page.waitForTimeout(5000);

  const canvas = await page.locator("#game canvas").evaluate(el => ({
    width: el.width,
    height: el.height,
    rect: (() => { const r = el.getBoundingClientRect(); return { width: r.width, height: r.height }; })(),
    webgl: !!(el.getContext("webgl2") || el.getContext("webgl"))
  }));
  if (canvas.width < 100 || canvas.height < 100 || canvas.rect.width < 100 || canvas.rect.height < 100) {
    throw new Error("The game canvas exists but has no usable rendered size: " + JSON.stringify(canvas));
  }
  if (!canvas.webgl) throw new Error("The game canvas did not initialize WebGL.");
  if (pageErrors.length) throw new Error("Browser runtime errors: " + pageErrors.join(" | "));
  if (badResponses.length) throw new Error("Game assets failed to load: " + JSON.stringify(badResponses));
  if (failedRequests.length) throw new Error("Browser requests failed: " + JSON.stringify(failedRequests));

  console.log(JSON.stringify({ ok: true, url, title: await page.title(), homeScreen: "visible", guestFlow: "passed", canvas, pageErrors, badResponses, failedRequests }, null, 2));
} catch (error) {
  await page.screenshot({ path: "web-smoke-failure.png", fullPage: true }).catch(() => {});
  console.error(JSON.stringify({ ok: false, url, error: error.message, pageErrors, badResponses, failedRequests }, null, 2));
  process.exitCode = 1;
} finally {
  await browser.close();
}
