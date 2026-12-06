import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { load } from 'cheerio';
const origin = 'https://trevorbrownmusic.com';
function preview(path) {
  const $ = load(readFileSync(`dist/${path}index.html`, 'utf8'));
  const image = $('meta[property="og:image"]').attr('content');
  assert.ok(image?.startsWith(`${origin}/`));
  assert.equal($('meta[name="twitter:image"]').attr('content'), image);
  assert.equal($('meta[name="twitter:card"]').attr('content'), 'summary_large_image');
  assert.ok(existsSync(`dist${new URL(image).pathname}`));
  return image;
}
test('homepage shares the new round tbm artwork', () => {
  assert.equal(preview(''), `${origin}/media/tbm-social-preview.png`);
});
test('Dronescapes shares its own featured photograph', () => {
  assert.equal(preview('dronescapes/'), `${origin}/wp-content/uploads/2018/03/DSC_9685-2000x1200.jpg`);
});
test('biography shares Trevor’s portrait', () => {
  assert.equal(preview('biography/'), `${origin}/wp-content/uploads/2018/03/TREV-BEGA.jpg`);
});
