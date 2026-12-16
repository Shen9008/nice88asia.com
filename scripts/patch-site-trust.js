/**
 * Trust, affiliate, and promo cleanup across static HTML + blogs.
 * Run: node scripts/patch-site-trust.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const skip = new Set(['node_modules', 'dist', '.git', '.wrangler']);

const LICENCE_OLD =
  /Cura[cç]ao eGaming — Licence <a href="https:\/\/www\.curacao-egaming\.com\/"[^>]*>8048\/JAZ2017-067<\/a>/g;
const LICENCE_OLD_PLAIN =
  /<p class="footer-licence__text">Cura[cç]ao eGaming — Licence <a href="https:\/\/www\.curacao-egaming\.com\/"[^>]*>8048\/JAZ2017-067<\/a><\/p>/g;
const LICENCE_BLOG_REPLACEMENT =
  '<p class="footer-licence__text">Licensed iGaming entertainment for adults 18+. Operator licensing, permitted markets, and dispute steps are in our <a href="../../terms.html">Terms &amp; Conditions</a>.</p>';
const LICENCE_NEW =
  'Licensed iGaming entertainment for adults 18+. Operator licensing, permitted markets, and dispute steps are in our <a href="../../terms.html">Terms &amp; Conditions</a>.';

const LICENCE_NEW_ROOT =
  'Licensed iGaming entertainment for adults 18+. Operator licensing, permitted markets, and dispute steps are in our <a href="terms.html">Terms &amp; Conditions</a>.';

const STAKE_BLOCK =
  /<section class="section promo-banner-section">[\s\S]*?Fancy Stake\?[\s\S]*?<\/section>\s*/g;

const LICENCE_NUMBER = /Licence No\. <strong>8048\/JAZ2017-067<\/strong>/g;
const LICENCE_SOFT =
  'services are provided in line with our published Terms &amp; Conditions and responsible-gaming policy';

function walkHtml(dir, out = []) {
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(name.name)) continue;
    const full = path.join(dir, name.name);
    if (name.isDirectory()) walkHtml(full, out);
    else if (name.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function dedupePromoIncludes(html) {
  const token = '<!-- INCLUDE: promo-banner -->';
  let first = html.indexOf(token);
  if (first === -1) return html;
  let next = html.indexOf(token, first + token.length);
  while (next !== -1) {
    html = html.slice(0, next) + html.slice(next + token.length);
    next = html.indexOf(token, first + token.length);
  }
  return html;
}

let filesChanged = 0;

for (const file of walkHtml(ROOT)) {
  if (file.includes(`${path.sep}dist${path.sep}`)) continue;
  let html = fs.readFileSync(file, 'utf8');
  const original = html;

  if (STAKE_BLOCK.test(html)) {
    html = html.replace(STAKE_BLOCK, '');
  }

  if (file.endsWith(path.join('partials', 'footer.html'))) {
    html = html.replace(LICENCE_OLD, LICENCE_NEW_ROOT);
  } else if (html.includes('footer-licence__text')) {
    html = html.replace(LICENCE_OLD_PLAIN, LICENCE_BLOG_REPLACEMENT);
    html = html.replace(LICENCE_OLD, file.includes(`${path.sep}blogs${path.sep}`) ? LICENCE_NEW : LICENCE_NEW_ROOT);
  }

  html = html.replace(LICENCE_NUMBER, LICENCE_SOFT);
  html = html.replace(/8048\/JAZ2017-067/g, 'applicable iGaming regulations');

  html = html.replace(
    /Nice88 Asia operates nice88asia\.com\. We hold a gaming licence issued by the <strong>Government of Cura[cç]ao<\/strong> \(Licence No\. <strong>[^<]+<\/strong>\)\.[^<]+<\/p>/,
    '<p>Nice88 Asia operates <strong>nice88asia.com</strong>. Operator licensing, permitted territories, AML requirements, and dispute resolution are described in these Terms. Do not play unless you are 18+ and online gambling is lawful where you are.</p>'
  );
  html = html.replace(
    /We hold a gaming licence issued by the <strong>Government of Cura[cç]ao<\/strong> \(Licence No\. <strong>[^<]+<\/strong>\)\.[^<]+<\/p>/,
    '<p>Nice88 Asia operates <strong>nice88asia.com</strong>. Licensing and data-protection obligations are described in these documents and our <a href="terms.html">Terms &amp; Conditions</a>.</p>'
  );
  html = html.replace(
    /Responsible gambling is a regulatory requirement under our gaming licence issued by the <strong>Government of Cura[cç]ao<\/strong> \(Licence No\. <strong>[^<]+<\/strong>\)\./,
    'Responsible gambling is a core requirement for licensed iGaming operators and for Nice88 Asia player protection policies.'
  );
  html = html.replace(/Licence No\. <strong>applicable iGaming regulations<\/strong>/g, 'applicable iGaming regulations');
  html = html.replace(/Cura�ao|Curaão|CuraÃ§ao/g, 'Curaçao');
  html = html.replace(/\uFFFD/g, '');

  const faqLegal =
    'Nice88 Asia publishes operator licensing, permitted markets, and dispute procedures in our <a href="terms.html">Terms &amp; Conditions</a>. We do not rely on unverifiable licence numbers in marketing copy — read those terms and play only if you are 18+.';
  html = html.replace(
    /Nice88 Asia is licensed by the <strong>[^<]+<\/strong> under[^<]+<\/strong>[^<]+<\/div>/,
    faqLegal + '</div>'
  );

  if (!file.includes(`${path.sep}blogs${path.sep}`)) {
    html = dedupePromoIncludes(html);
  }

  html = html.replace(/<h4>Casino<\/h4>/g, '<p class="footer__column-title">Casino</p>');
  html = html.replace(/<h4>Sports &amp; More<\/h4>/g, '<p class="footer__column-title">Sports &amp; More</p>');
  html = html.replace(/<h4>Sports & More<\/h4>/g, '<p class="footer__column-title">Sports & More</p>');
  html = html.replace(/<h4>Support<\/h4>/g, '<p class="footer__column-title">Support</p>');

  if (html !== original) {
    fs.writeFileSync(file, html, 'utf8');
    filesChanged++;
  }
}

console.log(`patch-site-trust: updated ${filesChanged} HTML files.`);