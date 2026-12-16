'use strict';

const fs = require('fs');
const path = require('path');
const { blogSidebarHubsHtml, blogEeatSourcesHtml } = require('./lib/site-link-targets.js');

const ROOT = path.resolve(__dirname, '..');
const BLOGS_DIR = path.join(ROOT, 'blogs');

const SIDEBAR_MARKER = '<p class="blog-sidebar-cta__text">Slots, live casino, sports, and bonuses at nice88asia.com.</p>';
const SIDEBAR_WITH_HUBS = `${SIDEBAR_MARKER}
              ${blogSidebarHubsHtml('../../')}`;

const EEAT_MARKER = 'class="blog-eeat-sources"';

function walkBlogIndexes() {
  const out = [];
  for (const name of fs.readdirSync(BLOGS_DIR, { withFileTypes: true })) {
    if (!name.isDirectory()) continue;
    const p = path.join(BLOGS_DIR, name.name, 'index.html');
    if (fs.existsSync(p)) out.push(p);
  }
  return out;
}

function patchFile(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  if (html.includes(SIDEBAR_MARKER) && !html.includes('blog-sidebar-hub-list')) {
    html = html.replace(SIDEBAR_MARKER, SIDEBAR_WITH_HUBS);
    changed = true;
  }

  if (!html.includes(EEAT_MARKER) && html.includes('<section class="blog-article-cta"')) {
    html = html.replace(
      /(\s*)<section class="blog-article-cta"/,
      `\n${blogEeatSourcesHtml('../../')}$1<section class="blog-article-cta"`
    );
    changed = true;
  }

  if (changed) fs.writeFileSync(filePath, html, 'utf8');
  return changed;
}

function run() {
  let n = 0;
  for (const p of walkBlogIndexes()) {
    if (patchFile(p)) n++;
  }
  console.log(`patch-blog-linking-blocks: updated ${n} blog posts.`);
}

run();