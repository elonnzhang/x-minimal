// bun tests/reply-width.ts — no account or network required.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'chromium', executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
  await page.setContent(`<html data-rx data-rx-route="status" data-rx-lines="read"><body>
    <main><article><div data-testid="tweetText" lang="zh">楼主分享的插件很好用，想请教一下下次什么时候还有机会参加这个活动。</div>
    <div data-rx-quote><div data-testid="tweetText">Quoted post</div></div></article>
    <article data-rx-translated><div data-rx-trbody lang="en">Thanks for sharing.</div></article></main>`);
  for (const sheet of ['base', 'classic']) {
    await page.addStyleTag({ path: `${import.meta.dir}/../entrypoints/x.content/${sheet}.css` });
  }
  await page.addStyleTag({ content: 'main { width: 700px }' });
  const body = page.locator('article > [data-testid="tweetText"], [data-rx-trbody]');
  const widths = () => body.evaluateAll(els => els.map(el => el.clientWidth));
  const quoteLimit = () => page.locator('[data-rx-quote] [data-testid="tweetText"]').evaluate(el => getComputedStyle(el).maxWidth);
  assert.deepEqual(await widths(), [700, 700], 'Replies and their translations should fill the text column');
  assert.equal(await quoteLimit(), '434px', 'Quoted posts retain the reading measure');
  for (const route of ['notifications', 'timeline']) {
    await page.evaluate(route => { document.documentElement.dataset.rxRoute = route; }, route);
    assert.deepEqual(await widths(), [700, 700], `${route} posts and translations fill the text column`);
    assert.equal(await quoteLimit(), 'none', `${route} quotes use the room inside the card`);
  }
  for (const route of ['bookmarks', 'explore', 'profile', 'home']) {
    await page.evaluate(route => { document.documentElement.dataset.rxRoute = route; }, route);
    assert.deepEqual(await widths(), [434, 434], `${route} posts retain the reading measure`);
    assert.equal(await quoteLimit(), '434px');
  }
  await page.evaluate(() => { document.documentElement.dataset.rxLines = 'full'; });
  assert.deepEqual(await widths(), [700, 700], 'Full-width mode also applies to feed posts');
  assert.equal(await quoteLimit(), 'none');
} finally {
  await browser.close();
}
