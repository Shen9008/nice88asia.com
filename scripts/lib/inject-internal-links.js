'use strict';

const {
  SITE_HUB_PHRASES,
  AUTHORITY_EXTERNAL_PHRASES,
} = require('./site-link-targets.js');

const EXCLUDED_PHRASES = new Set([
  'mansion88',
  'casino',
  'slots',
  'online casino',
  'live casino',
]);

const BLOG_BASE = '/blogs/';

/**
 * Injects internal links (hubs + other posts) and limited authority external links into HTML prose.
 */
function injectInternalLinks(html, blogs, currentSlug, opts = {}) {
  const maxLinks = opts.maxLinks ?? 14;
  const maxExternal = opts.maxExternal ?? 3;
  const maxPerSlug = opts.maxPerSlug ?? 1;
  const relatedSlugs = opts.relatedSlugs instanceof Set
    ? opts.relatedSlugs
    : new Set(opts.relatedSlugs || []);
  const excluded = new Set([
    ...EXCLUDED_PHRASES,
    ...(opts.excludePhrases || []).map((p) => p.toLowerCase()),
  ]);

  if (!html || typeof html !== 'string') return html;

  const phraseEntries = [];

  for (const hub of SITE_HUB_PHRASES) {
    phraseEntries.push({
      phrase: hub.phrase,
      href: hub.href,
      key: `hub:${hub.href}`,
      maxForTarget: 1,
      external: false,
    });
  }

  if (blogs?.length) {
    for (const b of blogs) {
      if (b.slug === currentSlug) continue;
      if (b.focus_keyword && b.focus_keyword.trim().length >= 3) {
        const phrase = b.focus_keyword.trim();
        const wordCount = phrase.split(/\s+/).length;
        if (wordCount >= 2 && !excluded.has(phrase.toLowerCase())) {
          phraseEntries.push({
            phrase,
            href: `${BLOG_BASE}${b.slug}/`,
            key: `blog:${b.slug}`,
            maxForTarget: maxPerSlug,
            external: false,
            related: relatedSlugs.has(b.slug),
          });
        }
      }
      if (b.title) {
        const shortTitle = b.title.split(/\s+/).slice(0, 5).join(' ').trim();
        if (shortTitle.length >= 8 && shortTitle !== (b.focus_keyword || '').trim()) {
          const wordCount = shortTitle.split(/\s+/).length;
          if (wordCount >= 2 && !excluded.has(shortTitle.toLowerCase())) {
            phraseEntries.push({
              phrase: shortTitle,
              href: `${BLOG_BASE}${b.slug}/`,
              key: `blog:${b.slug}`,
              maxForTarget: maxPerSlug,
              external: false,
              related: relatedSlugs.has(b.slug),
            });
          }
        }
      }
      if (Array.isArray(b.keywords)) {
        for (const kw of b.keywords) {
          const phrase = String(kw).trim();
          const wordCount = phrase.split(/\s+/).length;
          if (wordCount >= 2 && phrase.length >= 8 && !excluded.has(phrase.toLowerCase())) {
            phraseEntries.push({
              phrase,
              href: `${BLOG_BASE}${b.slug}/`,
              key: `blog:${b.slug}`,
              maxForTarget: maxPerSlug,
              external: false,
              related: relatedSlugs.has(b.slug),
            });
          }
        }
      }
    }
  }

  for (const ext of AUTHORITY_EXTERNAL_PHRASES) {
    phraseEntries.push({
      phrase: ext.phrase,
      href: ext.href,
      key: `ext:${ext.href}`,
      maxForTarget: 1,
      external: true,
      rel: ext.rel || 'noopener noreferrer',
    });
  }

  const seenPhrase = new Set();
  const sorted = phraseEntries
    .filter((e) => {
      const key = e.phrase.toLowerCase();
      if (seenPhrase.has(key)) return false;
      seenPhrase.add(key);
      return true;
    })
    .sort((a, b) => {
      const aRelated = a.related ? 1 : 0;
      const bRelated = b.related ? 1 : 0;
      if (bRelated !== aRelated) return bRelated - aRelated;
      return b.phrase.length - a.phrase.length;
    });

  const linkCount = { total: 0, external: 0, byKey: {} };

  const existingHrefRe = /href="([^"]+)"/g;
  let m;
  while ((m = existingHrefRe.exec(html)) !== null) {
    const href = m[1];
    if (href.startsWith(BLOG_BASE)) {
      const slug = href.slice(BLOG_BASE.length).replace(/\/$/, '');
      linkCount.byKey[`blog:${slug}`] = maxPerSlug;
    } else if (href.startsWith('http')) {
      linkCount.byKey[`ext:${href}`] = 1;
    } else {
      linkCount.byKey[`hub:${href}`] = 1;
    }
  }

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function isInsideAnchor(textBeforeMatch) {
    const lastOpen = textBeforeMatch.lastIndexOf('<a ');
    const lastOpenAlt = textBeforeMatch.lastIndexOf('<a>');
    const lastClose = textBeforeMatch.lastIndexOf('</a>');
    const openIndex = Math.max(lastOpen, lastOpenAlt);
    if (openIndex === -1) return false;
    return lastClose === -1 || openIndex > lastClose;
  }

  function isInsideHeading(textBeforeMatch) {
    const tags = ['<h1', '<h2', '<h3', '<h4', '<h5', '<h6'];
    const closeTags = ['</h1>', '</h2>', '</h3>', '</h4>', '</h5>', '</h6>'];
    const lastOpen = Math.max(...tags.map((t) => textBeforeMatch.lastIndexOf(t)));
    const lastClose = Math.max(...closeTags.map((t) => textBeforeMatch.lastIndexOf(t)));
    if (lastOpen === -1) return false;
    return lastClose === -1 || lastOpen > lastClose;
  }

  let result = html;

  for (const entry of sorted) {
    if (linkCount.total >= maxLinks) break;
    if (entry.external && linkCount.external >= maxExternal) continue;
    if ((linkCount.byKey[entry.key] || 0) >= entry.maxForTarget) continue;

    const wordBoundary = entry.phrase.length <= 5 ? `\\b${escapeRegex(entry.phrase)}\\b` : escapeRegex(entry.phrase);
    const re = new RegExp(wordBoundary, 'gi');
    let found = false;
    result = result.replace(re, (match, offset, fullString) => {
      if (found) return match;
      const before = fullString.substring(0, offset);
      if (isInsideAnchor(before)) return match;
      if (isInsideHeading(before)) return match;
      if (linkCount.total >= maxLinks) return match;
      if (entry.external && linkCount.external >= maxExternal) return match;
      if ((linkCount.byKey[entry.key] || 0) >= entry.maxForTarget) return match;

      found = true;
      linkCount.total++;
      if (entry.external) linkCount.external++;
      linkCount.byKey[entry.key] = (linkCount.byKey[entry.key] || 0) + 1;

      if (entry.external) {
        return `<a href="${entry.href}" target="_blank" rel="${entry.rel}" title="${entry.phrase}">${match}</a>`;
      }
      return `<a href="${entry.href}" title="${entry.phrase}">${match}</a>`;
    });
  }

  return result;
}

module.exports = { injectInternalLinks };