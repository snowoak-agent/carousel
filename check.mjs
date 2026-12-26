// 用 Playwright 在離線狀態開 index.html,逐個尺寸切換三種景、拉近、騎乘,檢查並擷圖。
// 用法: node check.mjs <輸出目錄> [尺寸名稱,用逗號分隔]
// Playwright 不列為相依: 用環境裡已經裝好的那一份。
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';

const { chromium } = createRequire(import.meta.url)('playwright');
const [out, only] = process.argv.slice(2);
if (!out) { console.error('用法: node check.mjs <輸出目錄> [尺寸名稱]'); process.exit(2); }
await mkdir(out, { recursive: true });
const sizes = [['phone', 390, 844], ['small', 320, 568], ['desktop', 1280, 720], ['landscape', 844, 390]]
  .filter(([name]) => !only || only.split(',').includes(name));
const url = new URL('index.html', import.meta.url).href;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let bad = 0;
const report = (name, problems) => { bad += problems.length; console.log(`${name}: ${problems.length ? problems.join(' | ') : '沒有問題'}`); };

// 容器用 CPU 算圖,很慢: 時間由這裡一格一格推進,每格 1/20 秒,只有擷圖的那一格才真的畫
function manual() {
  window.__draw = true;
  for (const f of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
    const real = WebGL2RenderingContext.prototype[f];
    WebGL2RenderingContext.prototype[f] = function (...a) { if (window.__draw) real.apply(this, a); };
  }
  let queue = [], t = 0;
  window.requestAnimationFrame = (f) => queue.push(f);
  window.__step = (n) => { for (let i = 0; i < n; i++) { const now = queue; queue = []; t += 50; for (const f of now) f(t); } };
}
// 濾掉的三種警告都來自這裡的 CPU 算圖,不是作品的問題
async function open(options, init) {
  const context = await browser.newContext({ offline: true, ...options });
  const page = await context.newPage(), problems = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels|KHR_parallel_shader_compile/.test(m.text()) && problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('request', (r) => !/^(file|data|blob):/.test(r.url()) && problems.push(`連外: ${r.url()}`));
  if (init) await page.addInitScript(init);
  await page.goto(url);
  return { page, problems, close: () => context.close() };
}
for (const [name, width, height] of sizes) {
  const { page, problems, close } = await open({ viewport: { width, height } }, manual);
  const run = (n) => page.evaluate((n) => { window.__draw = false; window.__step(n); }, n);
  const shot = async (step) => {
    await page.evaluate(() => { window.__draw = true; window.__step(1); });
    await page.screenshot({ path: `${out}/${name}-${step}.png`, timeout: 60000 });
  };
  await run(1); await page.waitForTimeout(100);
  await page.waitForFunction(() => { window.__step(1); return document.body.classList.contains('on'); }, null, { timeout: 60000, polling: 200 });
  await page.waitForTimeout(1500);
  const outside = await page.evaluate(() => [...document.querySelectorAll('button, h1')].filter((e) => {
    const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth || b.top < 0 || b.bottom > innerHeight;
  }).map((e) => e.id || e.dataset.s || e.tagName));
  if (outside.length) problems.push(`超出畫面: ${outside.join('、')}`);
  for (const scene of ['day', 'night', 'winter']) {
    await page.click(`[data-s=${scene}]`); await run(50);
    if (await page.getAttribute(`[data-s=${scene}]`, 'aria-pressed') !== 'true') problems.push(`切不到 ${scene}`);
    await shot(scene);
  }
  await page.mouse.move(width / 2, height / 3);
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, -200);
  await run(40); await shot('near');
  await page.click('#ride'); await run(80); await shot('ride');
  if (await page.innerText('#ride span') !== '下馬') problems.push('騎不上去');
  await page.click('#ride'); await run(80);
  await page.click('#snd');
  if (await page.getAttribute('#snd', 'aria-pressed') !== 'true') problems.push('音樂按鈕沒有反應');
  report(`${name} ${width}x${height}`, problems); await close();
}
{ // 減少動態效果: 換景不做漸變,下一格就到定位(平常要 1.8 秒)
  const seen = [];
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const { page, problems, close } = await open({ viewport: { width: 390, height: 844 }, reducedMotion }, manual);
    await page.waitForFunction(() => { window.__step(1); return document.body.classList.contains('on'); }, null, { timeout: 60000, polling: 200 });
    await page.waitForTimeout(1500);
    // 一格之後與三秒之後的畫面差多少: 立即完成的話,差別只剩木馬轉動
    seen.push(await page.evaluate(() => {
      const c = document.getElementById('c'), k = document.createElement('canvas'); k.width = 40; k.height = 12;
      const sky = () => { window.__step(1); const g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, c.width, c.height / 12, 0, 0, 40, 12); return [...g.getImageData(0, 0, 40, 12).data]; };
      document.querySelector('[data-s=night]').click(); const a = sky(); window.__draw = false; window.__step(60); window.__draw = true; const b = sky();
      return a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
    }));
    if (problems.length) report(`減少動態效果(${reducedMotion})`, problems);
    await close();
  }
  report(`減少動態效果(天空的差: 平常 ${seen[0].toFixed(1)}、減少時 ${seen[1].toFixed(1)})`, seen[1] < 4 && seen[0] > 15 ? [] : ['換景沒有立即完成,或平常沒有漸變']);
}
for (const [name, options, init] of [
  ['不執行 JavaScript', { javaScriptEnabled: false }, null],
  ['沒有 WebGL', {}, () => { HTMLCanvasElement.prototype.getContext = () => null; }],
]) {
  const { page, problems, close } = await open({ viewport: { width: 390, height: 844 }, ...options }, init);
  await page.waitForTimeout(1500);
  if (!(await page.isVisible('#no')) || await page.isVisible('#ld')) problems.push('沒有顯示替代文字');
  // 沒有 WebGL 時,three 與本頁本來就會各報一次
  report(name, init ? problems.filter((p) => !/WebGL|null/.test(p)) : problems); await close();
}
await browser.close();
process.exit(bad ? 1 : 0);
