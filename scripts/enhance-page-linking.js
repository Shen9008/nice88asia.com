'use strict';

const fs = require('fs');
const path = require('path');
const { injectInternalLinks } = require('./lib/inject-internal-links.js');
const { exploreHubsHtml, FEATURED_BLOG_SLUGS } = require('./lib/site-link-targets.js');

const ROOT = path.resolve(__dirname, '..');
const BLOGS_JSON = path.join(ROOT, 'assets/data/blogs.json');

const STATIC_PAGES = [
  'index.html',
  'slots.html',
  'live-casino.html',
  'table-games.html',
  'sports-betting.html',
  'payments.html',
  'mobile-app.html',
  'about-us.html',
  'faq.html',
  'responsible-gambling.html',
  'terms.html',
  'privacy.html',
  'blogs/index.html',
  'authors/jerome-liu.html',
];

const CONTENT_RE =
  /(<div class="content-page__content">)([\s\S]*?)(<\/div>\s*<\/div>\s*<\/section>)/;

function loadBlogs() {
  return JSON.parse(fs.readFileSync(BLOGS_JSON, 'utf8'));
}

function appendFeaturedBlogs(inner, blogs, base) {
  if (inner.includes('hub-featured-guides')) return inner;
  const parts = [];
  for (const slug of FEATURED_BLOG_SLUGS) {
    const b = blogs.find((x) => x.slug === slug);
    if (!b) continue;
    parts.push(`<a href="/blogs/${slug}/">${b.title || slug}</a>`);
  }
  if (!parts.length) return inner;
  return (
    inner +
    `\n<p class="hub-featured-guides"><strong>Expert guides:</strong> ${parts.join('; ')}.</p>\n`
  );
}

function enhanceFile(relPath, blogs) {
  const filePath = path.join(ROOT, relPath);
  if (!fs.existsSync(filePath)) return { status: 'skip', reason: 'missing' };
  let html = fs.readFileSync(filePath, 'utf8');
  const original = html;
  const base = relPath.includes('/') ? '../'.repeat(relPath.split('/').length - 1) : '';

  const match = html.match(CONTENT_RE);
  if (match) {
    const pageKey = relPath.replace(/\.html$/, '').replace(/\//g, '-');
    let inner = injectInternalLinks(match[2], blogs, `page:${pageKey}`, {
      maxLinks: 12,
      maxExternal: 2,
    });
    inner = appendFeaturedBlogs(inner, blogs, base === '' ? '/' : base);
    if (!inner.includes('hub-explore-strip')) {
      const explore = exploreHubsHtml();
      inner = inner.trimEnd() + '\n' + explore + '\n';
    }
    html = html.replace(match[0], match[1] + inner + match[3]);
  }

  if (relPath === 'index.html' && html.includes('id="seo-content"') && !html.includes('hub-explore-strip')) {
    html = html.replace(
      /(<section class="section" id="seo-content">[\s\S]*?<div class="content-page__content">)([\s\S]*?)(<\/div>\s*<\/div>\s*<\/section>)/,
      (_, open, inner, close) => {
        let next = injectInternalLinks(inner, blogs, 'page:home-seo', { maxLinks: 10, maxExternal: 2 });
        next = appendFeaturedBlogs(next, blogs, '');
        if (!next.includes('hub-explore-strip')) next += '\n' + exploreHubsHtml() + '\n';
        return open + next + close;
      }
    );
  }

  if (html === original) return { status: 'skip', reason: 'no change' };
  fs.writeFileSync(filePath, html, 'utf8');
  return { status: 'updated' };
}

function run() {
  const blogs = loadBlogs();
  let updated = 0;
  for (const rel of STATIC_PAGES) {
    const r = enhanceFile(rel, blogs);
    if (r.status === 'updated') {
      updated++;
      console.log(`  Updated: ${rel}`);
    }
  }
  console.log(`enhance-page-linking: ${updated} file(s) updated.`);
}

run();