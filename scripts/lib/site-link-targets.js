'use strict';

/** Marketing hub pages — longest phrases first for safe matching. */
const SITE_HUB_PHRASES = [
  { phrase: 'responsible gambling limits', href: '/responsible-gaming/' },
  { phrase: 'responsible gambling tools', href: '/responsible-gaming/' },
  { phrase: 'responsible gambling', href: '/responsible-gaming/' },
  { phrase: 'responsible gaming', href: '/responsible-gaming/' },
  { phrase: 'deposit and withdrawal', href: '/payments/' },
  { phrase: 'payment methods', href: '/payments/' },
  { phrase: 'ABA Pay', href: '/payments/' },
  { phrase: 'mobile casino app', href: '/mobile/' },
  { phrase: 'mobile app', href: '/mobile/' },
  { phrase: 'table games', href: '/table-games/' },
  { phrase: 'live baccarat', href: '/live-casino/' },
  { phrase: 'live dealer tables', href: '/live-casino/' },
  { phrase: 'live casino games', href: '/live-casino/' },
  { phrase: 'live casino', href: '/live-casino/' },
  { phrase: 'Asian handicap betting', href: '/sports/' },
  { phrase: 'Asian handicap', href: '/sports/' },
  { phrase: 'sports betting', href: '/sports/' },
  { phrase: 'sportsbook', href: '/sports/' },
  { phrase: 'online slots', href: '/slots/' },
  { phrase: 'slot games', href: '/slots/' },
  { phrase: 'Nice88 login', href: '/faq/' },
  { phrase: 'nice88asia.com', href: '/' },
  { phrase: 'Nice88 Asia', href: '/' },
  { phrase: 'about Nice88', href: '/about/' },
];

/** Trusted external references (EEAT) — short cap per page. */
const AUTHORITY_EXTERNAL_PHRASES = [
  { phrase: 'BeGambleAware', href: 'https://www.begambleaware.org', rel: 'noopener noreferrer' },
  { phrase: 'Gambling Therapy', href: 'https://www.gamblingtherapy.org', rel: 'noopener noreferrer' },
  { phrase: 'GamCare', href: 'https://www.gamcare.org.uk', rel: 'noopener noreferrer' },
  { phrase: 'iTech Labs', href: 'https://www.itechlabs.com', rel: 'noopener noreferrer' },
  { phrase: 'eCOGRA', href: 'https://www.ecogra.org', rel: 'noopener noreferrer' },
  { phrase: 'return to player', href: 'https://www.ecogra.org/resources-player-return-to-player/', rel: 'noopener noreferrer' },
  { phrase: 'random number generator', href: 'https://www.itechlabs.com/online-gaming-testing/', rel: 'noopener noreferrer' },
];

const EXPLORE_HUBS = [
  { label: 'Home', href: '/' },
  { label: 'Slots', href: '/slots/' },
  { label: 'Live casino', href: '/live-casino/' },
  { label: 'Table games', href: '/table-games/' },
  { label: 'Sports betting', href: '/sports/' },
  { label: 'Payments', href: '/payments/' },
  { label: 'Mobile', href: '/mobile/' },
  { label: 'Blogs', href: '/blogs/' },
  { label: 'FAQ', href: '/faq/' },
  { label: 'About', href: '/about/' },
  { label: 'Responsible gaming', href: '/responsible-gaming/' },
  { label: 'Terms', href: '/terms/' },
  { label: 'Privacy', href: '/privacy/' },
];

/** High-value blog slugs for hub cross-links on static pages */
const FEATURED_BLOG_SLUGS = [
  'how-to-start-playing-online-casino-games-in-asia-safely',
  'is-online-casino-gaming-safe-security-tips-for-players',
  'safe-payment-methods-for-online-casino-players-in-asia',
  '5-features-trusted-online-casinos-usually-share',
  'how-slot-machines-work-rng-explained-in-simple-terms',
  'browser-vs-app-which-casino-experience-is-better',
];

function exploreHubsHtml() {
  const items = EXPLORE_HUBS.map((h) => `<a href="${h.href}">${h.label}</a>`).join('');
  return (
    `<nav class="hub-explore-strip" aria-label="Explore Nice88 Asia">` +
    `<p class="hub-explore-strip__label">Explore Nice88 Asia</p>` +
    `<div class="hub-explore-strip__links">${items}</div></nav>`
  );
}

function blogSidebarHubsHtml(assetBase = '../../') {
  const links = [
    ['Slots', `${assetBase}slots.html`],
    ['Live casino', `${assetBase}live-casino.html`],
    ['Sports', `${assetBase}sports-betting.html`],
    ['Payments', `${assetBase}payments.html`],
    ['Mobile', `${assetBase}mobile-app.html`],
    ['FAQ', `${assetBase}faq.html`],
    ['Responsible gaming', `${assetBase}responsible-gambling.html`],
    ['About', `${assetBase}about-us.html`],
  ];
  const lis = links.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join('');
  return `<ul class="blog-sidebar-hub-list">${lis}</ul>`;
}

function blogEeatSourcesHtml(assetBase = '../../') {
  return `<aside class="blog-eeat-sources" aria-label="Editorial standards and trusted resources">
<p><strong>Editorial standards:</strong> Guide maintained by <a href="${assetBase}authors/jerome-liu/">Jerome Liu</a> (Nice88 Asia). Platform help: <a href="${assetBase}faq.html">FAQ</a>, <a href="${assetBase}payments.html">payments</a>, <a href="${assetBase}about-us.html#affiliate-disclosure">affiliate disclosure</a>. Independent safer-play &amp; testing bodies: <a href="https://www.ecogra.org" target="_blank" rel="noopener noreferrer">eCOGRA</a>, <a href="https://www.itechlabs.com" target="_blank" rel="noopener noreferrer">iTech Labs</a>, <a href="https://www.begambleaware.org" target="_blank" rel="noopener noreferrer">BeGambleAware</a>, <a href="https://www.gamcare.org.uk" target="_blank" rel="noopener noreferrer">GamCare</a>.</p>
</aside>`;
}

module.exports = {
  SITE_HUB_PHRASES,
  AUTHORITY_EXTERNAL_PHRASES,
  EXPLORE_HUBS,
  FEATURED_BLOG_SLUGS,
  exploreHubsHtml,
  blogSidebarHubsHtml,
  blogEeatSourcesHtml,
};