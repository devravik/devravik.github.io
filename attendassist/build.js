'use strict';
const fs = require('fs');
const path = require('path');

const SUB_PAGES = require('./page-data.js');
const { generateSeoArticle, generateFaqSection } = require('./seo-generator.js');

const ROOT = __dirname;
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.devravik.attendassist';
const BASE_URL = 'https://devravik.github.io';
const ASSETS = '/assets/attendassist';
function playStoreIcon(size) {
  return `<img class="play-store-icon" src="${ASSETS}/google-play-logo.png" alt="" width="${size}" height="${size}" aria-hidden="true" style="display:inline-block;flex-shrink:0;vertical-align:middle" />`;
}
const PLAY_ICON = playStoreIcon(18);
const PLAY_ICON_SM = playStoreIcon(14);
const CTA_TEXT = `${PLAY_ICON} Download Free on Play Store`;

// ─── Page configs ─────────────────────────────────────────────────────────────

const PAGES = [
  {
    slug: '',
    title: 'AttendAssist - Attendance, Payroll, Rent & Classroom App',
    description: 'Free offline app for tracking staff attendance, employee payroll, tenant rent, and classroom students. No account required. 100% private, zero cloud.',
    canonical: `${BASE_URL}/attendassist/`,
    ogImage: `${BASE_URL}${ASSETS}/attendance-app-banner.png`,
    sections: [
      { type: 'hero' },
      { type: 'trust_strip' },
      { type: 'pillars' },
      { type: 'features' },
      { type: 'screenshots' },
      { type: 'tools_teaser' },
      { type: 'cta' },
      { type: 'footer' },
    ],
  },
];

// ─── Icons (Lucide-compatible inline SVG, 24×24 viewBox) ─────────────────────
// Only the subset used on this page - zero CDN dependency.

const ICONS = {
  'smartphone': '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
  'lock': '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'tag': '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
  'house': '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  'clipboard-list': '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><line x1="12" x2="16" y1="11" y2="11"/><line x1="12" x2="16" y1="15" y2="15"/><line x1="8" x2="8.01" y1="11" y2="11"/><line x1="8" x2="8.01" y1="15" y2="15"/>',
  'building-2': '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
  'graduation-cap': '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  'shield-check': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  'layout-grid': '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  'calculator': '<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
  'database': '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
  'bell': '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  'users': '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
};

function icon(name, size = 24) {
  const paths = ICONS[name];
  if (!paths) throw new Error(`Unknown icon: "${name}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

// ─── Navigation ──────────────────────────────────────────────────────────────

function headerNavSection() {
  return `
  <a href="#main-content" class="skip-link">Skip to main content</a>
  <header class="site-header">
    <nav class="global-nav" aria-label="Primary">
      <div class="container global-nav-inner">
        <a class="global-nav-brand" href="/attendassist/" aria-label="AttendAssist home">
          <img class="global-nav-logo" src="${ASSETS}/attendance-app-logo.png" alt="" width="20" height="20" />
          <span>AttendAssist</span>
        </a>
        <ul class="global-nav-links" id="global-nav-menu">
          <li><a href="/attendassist/features/">Features</a></li>
          <li><a href="/attendassist/household-staff-attendance/">Household</a></li>
          <li><a href="/attendassist/staff-attendance-app/">Payroll</a></li>
          <li><a href="/attendassist/rent-management-app/">Rent</a></li>
          <li><a href="/attendassist/classroom-management-app/">Classroom</a></li>
          <li><a href="/attendassist/financial-calculators/">Tools</a></li>
          <li><a href="/attendassist/faq/">FAQ</a></li>
        </ul>
        <button type="button" class="global-nav-toggle" aria-expanded="false" aria-controls="global-nav-menu" aria-label="Toggle navigation menu">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
        </button>
      </div>
    </nav>
    <div class="sub-nav-frosted">
      <div class="container sub-nav-inner">
        <a class="sub-nav-title" href="/attendassist/">
          <img class="sub-nav-logo" src="${ASSETS}/attendance-app-logo.png" alt="" width="26" height="26" />
          <span>AttendAssist</span>
        </a>
        <div class="sub-nav-actions">
          <a class="sub-nav-link" href="/attendassist/features/">Features</a>
          <a class="sub-nav-link" href="/attendassist/screenshots/">Screenshots</a>
          <a class="sub-nav-link" href="/attendassist/faq/">FAQ</a>
          <a href="${PLAY_STORE_URL}" class="btn btn-primary btn-nav-cta" target="_blank" rel="noopener noreferrer">${PLAY_ICON_SM} Download Free</a>
        </div>
      </div>
    </div>
  </header>`;
}

// ─── Section renderers ────────────────────────────────────────────────────────

function heroSection() {
  return `
  <section class="tile tile-light hero">
    <div class="container hero-gallery">
      <div class="hero-copy">
        <h1>Attendance. Payroll.<br>Rent. Classroom.</h1>
        <p class="hero-sub">One offline app for staff, tenants, and students. Free, private, zero cloud.</p>
        <div class="hero-actions">
          <a href="${PLAY_STORE_URL}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">${PLAY_ICON} Download Free</a>
          <a href="#screenshots" class="btn btn-secondary-pill">See Screenshots</a>
        </div>
        <p class="hero-note">No ads · No subscriptions · No account required</p>
      </div>
      <div class="hero-media">
        <img class="product-render" src="${ASSETS}/attendance-app-banner.png" alt="AttendAssist app overview on Android" width="840" height="410" loading="eager" />
      </div>
    </div>
  </section>`;
}

function trustStripSection() {
  const badges = [
    { icon: 'smartphone', title: '100% Offline', sub: 'No internet required, ever' },
    { icon: 'lock', title: 'No Account Needed', sub: 'Zero sign-up, zero email' },
    { icon: 'tag', title: 'Completely Free', sub: 'No ads, no subscriptions' },
  ];
  return `
  <section class="tile tile-dark trust-strip" aria-label="Core guarantees">
    <div class="container trust-inner">
      ${badges.map(b => `
      <div class="trust-badge">
        <span class="trust-icon">${icon(b.icon, 24)}</span>
        <div>
          <strong>${b.title}</strong>
          <span>${b.sub}</span>
        </div>
      </div>`).join('')}
    </div>
  </section>`;
}

function pillarsSection() {
  const pillars = [
    {
      icon: 'house',
      title: 'Household Staff',
      sub: 'Track maids, cooks, drivers, and more. Daily attendance + salary history per person.',
      href: '/attendassist/household-staff-attendance/',
    },
    {
      icon: 'clipboard-list',
      title: 'Attendance &amp; Payroll',
      sub: 'Mark daily status, export monthly CSV, record salary, bonus, and advance payments.',
      href: '/attendassist/staff-attendance-app/',
    },
    {
      icon: 'building-2',
      title: 'Rent &amp; Tenant',
      sub: 'Monthly rent tracking, security deposit, yearly summaries - per tenant.',
      href: '/attendassist/rent-management-app/',
    },
    {
      icon: 'graduation-cap',
      title: 'Classroom',
      sub: 'Bulk attendance, fee collection, student roll numbers - built for tutors and coaching centers.',
      href: '/attendassist/classroom-management-app/',
    },
  ];
  return `
  <section class="tile tile-parchment pillars">
    <div class="container">
      <div class="section-head">
        <h2>Everything you manage, in one app.</h2>
        <p class="section-sub">Household, business, and classroom workflows unified in a single offline interface.</p>
      </div>
      <div class="pillars-grid">
        ${pillars.map(p => `
        <a class="utility-card" href="${p.href}">
          <span class="utility-card-icon">${icon(p.icon, 28)}</span>
          <h3>${p.title}</h3>
          <p>${p.sub}</p>
          <span class="text-link">Learn more ›</span>
        </a>`).join('')}
      </div>
    </div>
  </section>`;
}

function featuresSection() {
  const usps = [
    {
      icon: 'shield-check',
      title: 'Privacy First',
      body: 'All data lives on your device in SQLite. No servers, no cloud, no tracking. Your staff and tenant data never leaves your phone.',
    },
    {
      icon: 'layout-grid',
      title: 'All-in-One',
      body: 'Attendance, payroll, rent, classroom, to-do list, and 28 financial tools - one app, nothing to install separately.',
    },
    {
      icon: 'calculator',
      title: '28 Free Tools',
      body: 'SIP, FD, EMI, GST, unit converter, salary calculator - a full financial toolkit included at no extra cost.',
    },
    {
      icon: 'database',
      title: 'Full Data Portability',
      body: 'Export everything as JSON, import onto any device. Switch phones without losing a single record.',
    },
    {
      icon: 'bell',
      title: 'Smart Reminders',
      body: "Background notifications if attendance hasn't been marked within 2+ hours of the usual arrival time.",
    },
    {
      icon: 'users',
      title: '40 Ready-to-Use Roles',
      body: '14 household roles (maid, cook, driver…) and 26 business roles - get started instantly.',
    },
  ];
  return `
  <section class="tile tile-light features">
    <div class="container">
      <div class="section-head">
        <h2>Built for the way you actually work.</h2>
      </div>
      <div class="editorial-grid">
        ${usps.map(u => `
        <div class="editorial-item">
          <span class="editorial-icon">${icon(u.icon, 24)}</span>
          <h3>${u.title}</h3>
          <p>${u.body}</p>
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

const SCREENSHOTS = [
  { file: 'Screenshot_dashboard.png', label: 'Dashboard overview' },
  { file: 'Screenshot_stafflist.png', label: 'Staff list' },
  { file: 'Screenshot_add_staff_type.png', label: 'Add staff' },
  { file: 'Screenshot_attendance_screen.png', label: 'Attendance calendar' },
  { file: 'Screenshot_classroom_dashboard.png', label: 'Classroom view' },
  { file: 'Screenshot_tenant_detail.png', label: 'Tenant management' },
  { file: 'Screenshot_tools_index.png', label: 'Financial tools' },
  { file: 'Screenshot_settings.png', label: 'Settings' },
  { file: 'Screenshot_sip_calc.png', label: 'SIP calculator' },
  { file: 'Screenshot_unit_converter.png', label: 'Unit converter' },
  { file: 'Screenshot_home_loan_calc.png', label: 'Home loan calculator' },
  { file: 'Screenshot_age_calc.png', label: 'Age calculator' },
  { file: 'Screenshot_gst_calc.png', label: 'GST calculator' },
  { file: 'Screenshot_date_diff_calc.png', label: 'Date difference' },
];

function screenshotsSection() {
  const renderItems = (isClone) => SCREENSHOTS.map((s, idx) => `
      <figure class="screenshot-item"${isClone ? ' aria-hidden="true"' : ''}>
        <img class="product-render-sm" src="${ASSETS}/${s.file}" alt="${isClone ? '' : `AttendAssist - ${s.label}`}" loading="lazy" width="200" height="444" />
        <figcaption>${s.label}</figcaption>
      </figure>`).join('');

  return `
  <section class="tile tile-dark-2 screenshots" id="screenshots" aria-roledescription="carousel" aria-label="App screenshots">
    <div class="container screenshots-header">
      <div class="section-head">
        <h2>See it in action.</h2>
        <p class="section-sub">Quiet chrome. One primary action per screen.</p>
      </div>
      <button type="button" class="btn-icon-circular carousel-pause-btn" aria-label="Pause screenshot carousel">
        <svg class="icon-pause" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>
        <svg class="icon-play" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" hidden><polygon points="6 4 20 12 6 20 6 4"/></svg>
      </button>
    </div>
    <div class="screenshots-viewport">
      <div class="screenshots-track">
        <div class="screenshots-group">${renderItems(false)}</div>
        <div class="screenshots-group screenshots-group-clone" aria-hidden="true">${renderItems(true)}</div>
      </div>
    </div>
  </section>`;
}

function toolsTeaserSection() {
  const categories = [
    { name: 'Investments', tools: 'SIP · Lumpsum · PPF · NPS · SWP · Goal Planner' },
    { name: 'Loans &amp; EMI', tools: 'Home Loan · Car Loan · Bike Loan · Rent vs Buy' },
    { name: 'Savings', tools: 'Fixed Deposit · Recurring Deposit · Retirement' },
    { name: 'Everyday', tools: 'Salary · Compound Interest · Profit · Discount · Inflation' },
    { name: 'Business Utilities', tools: 'GST · Cash Counter · Unit Converter · Age · Date Diff' },
  ];
  return `
  <section class="tile tile-dark-3 tools-teaser">
    <div class="container">
      <div class="tools-header">
        <div>
          <h2>28 financial tools. Free.</h2>
          <p class="section-sub">Usually sold as separate apps. Included in AttendAssist at no cost.</p>
        </div>
        <a href="${PLAY_STORE_URL}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">${PLAY_ICON} Get the App</a>
      </div>
      <div class="tools-grid">
        ${categories.map(c => `
        <div class="tool-category">
          <h3>${c.name}</h3>
          <p>${c.tools}</p>
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function ctaSection() {
  return `
  <section class="tile tile-light cta-section">
    <div class="container cta-gallery">
      <img class="cta-logo" src="${ASSETS}/attendance-app-logo.png" alt="AttendAssist app icon" width="72" height="72" />
      <h2>Start tracking in 30 seconds.</h2>
      <p class="section-sub">Free download. No account. Works offline from day one.</p>
      <a href="${PLAY_STORE_URL}" class="btn btn-store-hero" target="_blank" rel="noopener noreferrer">${PLAY_ICON} Download on Play Store</a>
    </div>
  </section>`;
}

function footerSection() {
  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <h4>AttendAssist</h4>
          <a href="/attendassist/">Home</a>
          <a href="/attendassist/features/">Features</a>
          <a href="/attendassist/screenshots/">Screenshots</a>
          <a href="/attendassist/faq/">FAQ</a>
          <a href="/attendassist/download/">Download</a>
          <a href="/attendassist/privacy-first/">Privacy</a>
          <a href="/attendassist/offline-app/">Offline App</a>
          <a href="/attendassist/free-app/">Free App</a>
        </div>
        <div class="footer-col">
          <h4>Household Staff</h4>
          <a href="/attendassist/household-staff-attendance/">Overview</a>
          <a href="/attendassist/maid-attendance-app/">Maid</a>
          <a href="/attendassist/driver-attendance-app/">Driver</a>
          <a href="/attendassist/cook-attendance-app/">Cook</a>
          <a href="/attendassist/nanny-attendance-app/">Nanny</a>
          <a href="/attendassist/gardener-attendance-app/">Gardener</a>
          <a href="/attendassist/household-payroll/">Household Payroll</a>
          <a href="/attendassist/domestic-helper-management/">Domestic Help</a>
        </div>
        <div class="footer-col">
          <h4>Attendance &amp; Payroll</h4>
          <a href="/attendassist/staff-attendance-app/">Staff Attendance</a>
          <a href="/attendassist/employee-attendance-app/">Employee Attendance</a>
          <a href="/attendassist/offline-attendance-app/">Offline Tracking</a>
          <a href="/attendassist/digital-attendance-register/">Digital Register</a>
          <a href="/attendassist/attendance-tracker/">Tracker</a>
          <a href="/attendassist/payroll-management/">Payroll</a>
          <a href="/attendassist/salary-tracker/">Salary Tracker</a>
          <a href="/attendassist/payroll-with-attendance/">Payroll + Attendance</a>
        </div>
        <div class="footer-col">
          <h4>Rent &amp; Classroom</h4>
          <a href="/attendassist/rent-management-app/">Rent Management</a>
          <a href="/attendassist/tenant-management-app/">Tenant Management</a>
          <a href="/attendassist/rent-collection-tracker/">Rent Collection</a>
          <a href="/attendassist/classroom-management-app/">Classroom</a>
          <a href="/attendassist/student-attendance-app/">Student Attendance</a>
          <a href="/attendassist/coaching-center-management/">Coaching Center</a>
          <a href="/attendassist/tuition-fee-tracker/">Fee Tracker</a>
        </div>
        <div class="footer-col">
          <h4>Tools &amp; More</h4>
          <a href="/attendassist/financial-calculators/">Financial Tools</a>
          <a href="/attendassist/sip-calculator/">SIP Calculator</a>
          <a href="/attendassist/emi-calculator/">EMI Calculator</a>
          <a href="/attendassist/gst-calculator/">GST Calculator</a>
          <a href="/attendassist/unit-converter/">Unit Converter</a>
          <a href="/attendassist/vs-excel/">vs Excel</a>
          <a href="/attendassist/blog/best-offline-attendance-app/">Blog</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 <a href="https://devravik.github.io">devravik</a> &middot; <a href="${PLAY_STORE_URL}" target="_blank" rel="noopener noreferrer">${PLAY_ICON_SM} Play Store</a> &middot; <a href="https://buymeacoffee.com/devravik" target="_blank" rel="noopener noreferrer">Donate</a></span>
      </div>
    </div>
  </footer>`;
}

// ─── Sub-page section renderers ────────────────────────────────────────────────

function subHeroSection(page) {
  const bullets = (page.bullets || []).map(b => `<li><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> ${b}</li>`).join('');
  return `
  <section class="tile tile-light hero">
    <div class="container hero-gallery">
      <div class="hero-copy">
        <h1>${page.h1}</h1>
        <p class="hero-sub">${page.sub}</p>
        <div class="hero-actions">
          <a href="${PLAY_STORE_URL}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">${CTA_TEXT}</a>
        </div>
        ${bullets ? `<ul class="hero-bullets">${bullets}</ul>` : ''}
      </div>
      <div class="hero-media">
        <img class="product-render" src="${ASSETS}/attendance-app-banner.png" alt="AttendAssist app overview on Android" width="840" height="410" loading="eager" />
      </div>
    </div>
  </section>`;
}

function subFeaturesSection(page) {
  const feats = (page.features || []).map(f => `
    <div class="utility-card">
      <h3>${f.title}</h3>
      <p>${f.body}</p>
    </div>`).join('');
  return `
  <section class="tile tile-parchment features">
    <div class="container">
      <div class="section-head">
        <h2>Key features.</h2>
        <p class="section-sub">Everything you need to manage ${page.category === 'household' ? 'household staff' : page.category === 'attendance' ? 'attendance' : page.category === 'payroll' ? 'payroll' : page.category === 'tenants' ? 'tenants and rent' : page.category === 'classroom' ? 'classroom' : page.category === 'business' ? 'employees' : page.category === 'tools' ? 'your finances' : 'your records'} effectively.</p>
      </div>
      <div class="features-grid">
        ${feats}
      </div>
    </div>
  </section>`;
}

function subTrustStripSection() {
  return trustStripSection();
}

const PILLAR_LINKS = [
  { href: '/attendassist/household-staff-attendance/', title: 'Household Staff', sub: 'Track maids, drivers, cooks, and nannies. Daily attendance and salary per person.' },
  { href: '/attendassist/staff-attendance-app/', title: 'Attendance &amp; Payroll', sub: 'Mark daily status, export CSV, manage salary, bonus, and advance payments.' },
  { href: '/attendassist/rent-management-app/', title: 'Rent &amp; Tenant', sub: 'Monthly rent tracking, security deposits, yearly summaries per tenant.' },
  { href: '/attendassist/classroom-management-app/', title: 'Classroom', sub: 'Bulk attendance, fee collection, roll numbers for tutors and coaches.' },
];

function subPillarsSection() {
  return `
  <section class="tile tile-light pillars">
    <div class="container">
      <div class="section-head">
        <h2>Also available in AttendAssist.</h2>
        <p class="section-sub">AttendAssist covers four core workflows across one offline app.</p>
      </div>
      <div class="editorial-grid editorial-grid-4">
        ${PILLAR_LINKS.map(p => `
        <a class="editorial-item editorial-link-item" href="${p.href}">
          <h3>${p.title}</h3>
          <p>${p.sub}</p>
          <span class="text-link">Learn more ›</span>
        </a>`).join('')}
      </div>
    </div>
  </section>`;
}

function subToolsTeaserSection() {
  return toolsTeaserSection();
}

function subCtaSection() {
  return ctaSection();
}

function subFooterSection() {
  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <h4>AttendAssist</h4>
          <a href="/attendassist/">Home</a>
          <a href="/attendassist/features/">Features</a>
          <a href="/attendassist/screenshots/">Screenshots</a>
          <a href="/attendassist/faq/">FAQ</a>
          <a href="/attendassist/download/">Download</a>
          <a href="/attendassist/privacy-first/">Privacy</a>
          <a href="/attendassist/offline-app/">Offline App</a>
          <a href="/attendassist/free-app/">Free App</a>
        </div>
        <div class="footer-col">
          <h4>Household Staff</h4>
          <a href="/attendassist/household-staff-attendance/">Overview</a>
          <a href="/attendassist/maid-attendance-app/">Maid</a>
          <a href="/attendassist/driver-attendance-app/">Driver</a>
          <a href="/attendassist/cook-attendance-app/">Cook</a>
          <a href="/attendassist/nanny-attendance-app/">Nanny</a>
          <a href="/attendassist/gardener-attendance-app/">Gardener</a>
          <a href="/attendassist/household-payroll/">Household Payroll</a>
          <a href="/attendassist/domestic-helper-management/">Domestic Help</a>
        </div>
        <div class="footer-col">
          <h4>Attendance &amp; Payroll</h4>
          <a href="/attendassist/staff-attendance-app/">Staff Attendance</a>
          <a href="/attendassist/employee-attendance-app/">Employee Attendance</a>
          <a href="/attendassist/offline-attendance-app/">Offline Tracking</a>
          <a href="/attendassist/digital-attendance-register/">Digital Register</a>
          <a href="/attendassist/attendance-tracker/">Tracker</a>
          <a href="/attendassist/payroll-management/">Payroll</a>
          <a href="/attendassist/salary-tracker/">Salary Tracker</a>
          <a href="/attendassist/payroll-with-attendance/">Payroll + Attendance</a>
        </div>
        <div class="footer-col">
          <h4>Rent &amp; Classroom</h4>
          <a href="/attendassist/rent-management-app/">Rent Management</a>
          <a href="/attendassist/tenant-management-app/">Tenant Management</a>
          <a href="/attendassist/rent-collection-tracker/">Rent Collection</a>
          <a href="/attendassist/classroom-management-app/">Classroom</a>
          <a href="/attendassist/student-attendance-app/">Student Attendance</a>
          <a href="/attendassist/coaching-center-management/">Coaching Center</a>
          <a href="/attendassist/tuition-fee-tracker/">Fee Tracker</a>
        </div>
        <div class="footer-col">
          <h4>Tools &amp; More</h4>
          <a href="/attendassist/financial-calculators/">Financial Tools</a>
          <a href="/attendassist/sip-calculator/">SIP Calculator</a>
          <a href="/attendassist/emi-calculator/">EMI Calculator</a>
          <a href="/attendassist/gst-calculator/">GST Calculator</a>
          <a href="/attendassist/unit-converter/">Unit Converter</a>
          <a href="/attendassist/vs-excel/">vs Excel</a>
          <a href="/attendassist/blog/best-offline-attendance-app/">Blog</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 <a href="https://devravik.github.io">devravik</a> &middot; <a href="${PLAY_STORE_URL}" target="_blank" rel="noopener noreferrer">${PLAY_ICON_SM} Play Store</a> &middot; <a href="https://buymeacoffee.com/devravik" target="_blank" rel="noopener noreferrer">Donate</a></span>
      </div>
    </div>
  </footer>`;
}

const SUB_SECTION_RENDERERS = {
  hero: subHeroSection,
  trust_strip: subTrustStripSection,
  pillars: subPillarsSection,
  features: subFeaturesSection,
  screenshots: screenshotsSection,
  tools_teaser: subToolsTeaserSection,
  seo_article: generateSeoArticle,
  faq_section: generateFaqSection,
  cta: subCtaSection,
  footer: subFooterSection,
};

const NAV_SCRIPT = `<script>
(function(){
  var btn=document.querySelector('.global-nav-toggle');
  var menu=document.getElementById('global-nav-menu');
  if(btn&&menu){
    btn.addEventListener('click',function(){
      var open=btn.getAttribute('aria-expanded')==='true';
      btn.setAttribute('aria-expanded',String(!open));
      menu.classList.toggle('is-open',!open);
    });
  }
  var pauseBtn=document.querySelector('.carousel-pause-btn');
  var track=document.querySelector('.screenshots-track');
  if(pauseBtn&&track){
    var pauseIcon=pauseBtn.querySelector('.icon-pause');
    var playIcon=pauseBtn.querySelector('.icon-play');
    pauseBtn.addEventListener('click',function(){
      var paused=track.classList.toggle('is-paused');
      pauseBtn.setAttribute('aria-label',paused?'Play screenshot carousel':'Pause screenshot carousel');
      if(pauseIcon&&playIcon){
        pauseIcon.hidden=paused;
        playIcon.hidden=!paused;
      }
    });
  }
})();
</script>`;

function subSections(page) {
  const defaultSections = ['hero', 'trust_strip', 'features', 'pillars', 'tools_teaser', 'seo_article', 'faq_section', 'cta'];
  return defaultSections.map(type => {
    const renderer = SUB_SECTION_RENDERERS[type];
    if (!renderer) throw new Error(`Unknown sub-section type: "${type}"`);
    return renderer(page);
  }).join('\n');
}

function subTemplate(page) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escAttr(page.title)}</title>
  <meta name="description" content="${escAttr(page.description)}" />
  <link rel="canonical" href="${BASE_URL}/attendassist/${page.slug}/" />
  <meta property="og:title" content="${escAttr(page.title)}" />
  <meta property="og:description" content="${escAttr(page.description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${BASE_URL}/attendassist/${page.slug}/" />
  <meta property="og:image" content="${BASE_URL}${ASSETS}/attendance-app-banner.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escAttr(page.title)}" />
  <meta name="twitter:description" content="${escAttr(page.description)}" />
  <meta name="twitter:image" content="${BASE_URL}${ASSETS}/attendance-app-banner.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600&display=swap" rel="stylesheet" />
  <style>${CSS}${SUB_CSS}</style>
</head>
<body>
  ${headerNavSection()}
  <main id="main-content" tabindex="-1">
    ${subSections(page)}
  </main>
  ${subFooterSection()}
  ${NAV_SCRIPT}
</body>
</html>`;
}

const SUB_CSS = `
  .hero-bullets {
    list-style: none; padding: 0; margin: 20px auto 0;
    display: flex; flex-wrap: wrap; justify-content: center; gap: 10px 24px;
    max-width: 720px;
  }
  .hero-bullets li {
    display: inline-flex; align-items: center; gap: 6px;
    font-size: 0.875rem; color: var(--ink-muted-80); letter-spacing: -0.224px;
  }
  .hero-bullets svg { flex-shrink: 0; }
  .features-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; }
  .editorial-grid-4 { grid-template-columns: repeat(4, 1fr); }
  .seo-article { padding: var(--section-pad) 0; background: var(--canvas); }
  .seo-inner { max-width: 65ch; margin: 0 auto; color: var(--ink-muted-80); font-size: 1.0625rem; line-height: 1.47; letter-spacing: -0.374px; text-wrap: pretty; }
  .seo-inner h2 { font-family: var(--font-display); font-size: clamp(1.5rem, 1.2rem + 1vw, 2.125rem); font-weight: 600; color: var(--ink); line-height: 1.2; letter-spacing: -0.374px; margin: 0 0 16px; text-wrap: balance; }
  .seo-inner h3 { font-family: var(--font-display); font-size: 1.3125rem; font-weight: 600; color: var(--ink); line-height: 1.19; letter-spacing: 0.231px; margin: 36px 0 12px; }
  .seo-inner p { margin-bottom: 20px; }
  .seo-inner ul { margin: 0 0 24px 20px; }
  .seo-inner li { margin-bottom: 8px; }
  .seo-inner strong { color: var(--ink); font-weight: 600; }
  .faq-section { padding: var(--section-pad) 0; background: var(--canvas-parchment); }
  .faq-inner { max-width: 720px; margin: 0 auto; }
  .faq-inner h2 { font-family: var(--font-display); font-size: clamp(1.75rem, 1.4rem + 1.5vw, 2.5rem); font-weight: 600; color: var(--ink); line-height: 1.1; margin-bottom: 32px; text-align: center; text-wrap: balance; }
  .faq-item { background: var(--canvas); border: 1px solid var(--hairline); border-radius: var(--rounded-lg); margin-bottom: 12px; }
  .faq-question { padding: 18px 24px; font-weight: 600; font-size: 1.0625rem; letter-spacing: -0.374px; color: var(--ink); cursor: pointer; user-select: none; list-style: none; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
  .faq-question::-webkit-details-marker { display: none; }
  .faq-question::after { content: '+'; font-size: 1.375rem; font-weight: 300; color: var(--primary); flex-shrink: 0; }
  .faq-item[open] .faq-question::after { content: '−'; }
  .faq-question:focus-visible { outline: 2px solid var(--primary-focus); outline-offset: 2px; border-radius: var(--rounded-lg); }
  .faq-answer { padding: 0 24px 20px; color: var(--ink-muted-80); font-size: 1.0625rem; line-height: 1.47; letter-spacing: -0.374px; border-top: 1px solid var(--divider-soft); padding-top: 16px; }
  @media (max-width: 1068px) {
    .editorial-grid-4 { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 640px) {
    .features-grid, .editorial-grid-4 { grid-template-columns: 1fr; }
    .hero-bullets { justify-content: flex-start; }
  }
`;

// ─── JSON-LD ──────────────────────────────────────────────────────────────────

function jsonLd(page) {
  return `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "MobileApplication",
  "name": "AttendAssist",
  "operatingSystem": "Android",
  "applicationCategory": "BusinessApplication",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
  "url": "${PLAY_STORE_URL}",
  "description": "${page.description}",
  "image": "${page.ogImage}"
}
</script>`;
}

// ─── CSS ──────────────────────────────────────────────────────────────────────

const CSS = `
  :root {
    --primary: #1c355e;
    --primary-hover: #254478;
    --primary-focus: #4a7fd4;
    --primary-on-dark: #8ab4f8;
    --ink: #1d1d1f;
    --body-on-dark: #ffffff;
    --body-muted: #cccccc;
    --ink-muted-80: #333333;
    --ink-muted-48: #7a7a7a;
    --divider-soft: #f0f0f0;
    --hairline: #e0e0e0;
    --canvas: #ffffff;
    --canvas-parchment: #f5f5f7;
    --surface-pearl: #fafafc;
    --surface-tile-1: #272729;
    --surface-tile-2: #2a2a2c;
    --surface-tile-3: #252527;
    --surface-black: #000000;
    --surface-chip-translucent: rgba(210, 210, 215, 0.64);
    --on-primary: #ffffff;

    --font-display: "SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
    --font-text: "SF Pro Text", -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;

    --rounded-none: 0px;
    --rounded-sm: 8px;
    --rounded-md: 11px;
    --rounded-lg: 18px;
    --rounded-pill: 9999px;

    --section-pad: 80px;
    --product-shadow: 3px 5px 30px 0 rgba(0, 0, 0, 0.22);
  }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body {
    font-family: var(--font-text);
    background: var(--canvas);
    color: var(--ink);
    font-size: 1.0625rem;
    font-weight: 400;
    line-height: 1.47;
    letter-spacing: -0.374px;
    -webkit-font-smoothing: antialiased;
  }
  a { color: inherit; text-decoration: none; }
  img { max-width: 100%; height: auto; display: block; }
  :focus-visible { outline: 2px solid var(--primary-focus); outline-offset: 2px; }

  .container { max-width: 1020px; margin: 0 auto; padding-inline: 24px; }

  /* ─── Skip Link ──────────────────────────────────────────────────────── */
  .skip-link {
    position: absolute; inset-block-start: -100px; inset-inline-start: 16px;
    z-index: 999; background: var(--primary); color: var(--on-primary);
    padding: 10px 18px; border-radius: var(--rounded-pill);
    font-size: 0.875rem; font-weight: 600;
  }
  .skip-link:focus { inset-block-start: 8px; }

  /* ─── Two-Row Navigation ─────────────────────────────────────────────── */
  .site-header { position: sticky; top: 0; z-index: 100; }

  .global-nav {
    background: var(--surface-black);
    color: var(--body-on-dark);
    min-block-size: 44px;
    display: flex; align-items: center;
  }
  .global-nav-inner {
    width: 100%;
    display: flex; align-items: center; justify-content: space-between; gap: 20px;
    position: relative;
  }
  .global-nav-brand {
    display: inline-flex; align-items: center; gap: 8px;
    font-size: 0.75rem; font-weight: 600; letter-spacing: -0.12px;
    padding-block: 8px; white-space: nowrap;
  }
  .global-nav-logo { width: 20px; height: 20px; border: 0; border-radius: 0; object-fit: cover; }
  .global-nav-links {
    list-style: none; display: flex; align-items: center; gap: 20px;
  }
  .global-nav-links a {
    font-size: 0.75rem; font-weight: 400; line-height: 1; letter-spacing: -0.12px;
    color: var(--body-muted); padding: 8px 4px; transition: color 0.15s ease-out;
  }
  .global-nav-links a:hover { color: var(--body-on-dark); }
  .global-nav-toggle {
    display: none; background: transparent; border: 0; color: var(--body-on-dark);
    min-inline-size: 44px; min-block-size: 44px;
    align-items: center; justify-content: center; cursor: pointer;
  }

  .sub-nav-frosted {
    background: rgba(245, 245, 247, 0.80);
    -webkit-backdrop-filter: saturate(180%) blur(20px);
    backdrop-filter: saturate(180%) blur(20px);
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
    min-block-size: 52px;
    display: flex; align-items: center;
  }
  .sub-nav-inner {
    width: 100%;
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
  }
  .sub-nav-title {
    display: inline-flex; align-items: center; gap: 10px;
    font-family: var(--font-display);
    font-size: 1.3125rem; font-weight: 600; line-height: 1.19; letter-spacing: 0.231px;
    color: var(--ink);
  }
  .sub-nav-logo { width: 26px; height: 26px; border-radius: 6px; object-fit: cover; }
  .sub-nav-actions { display: flex; align-items: center; gap: 20px; }
  .sub-nav-link {
    font-size: 0.875rem; font-weight: 400; line-height: 1.29; letter-spacing: -0.224px;
    color: var(--ink-muted-80); transition: color 0.15s ease-out;
  }
  .sub-nav-link:hover { color: var(--primary); }

  /* ─── Buttons ────────────────────────────────────────────────────────── */
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    font-family: var(--font-text); font-size: 1.0625rem; font-weight: 400;
    line-height: 1.24; letter-spacing: -0.374px;
    border-radius: var(--rounded-pill); padding: 11px 22px;
    cursor: pointer; white-space: nowrap; border: 1px solid transparent;
    transition: transform 0.12s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.15s ease-out, background-color 0.15s ease-out;
  }
  .btn:active { transform: scale(0.95); }
  .btn:focus-visible { outline: 2px solid var(--primary-focus); outline-offset: 2px; }

  .btn-primary { background: var(--primary); color: var(--on-primary); }
  .btn-primary:hover { background: var(--primary-hover); }
  .tile-dark .btn-primary,
  .tile-dark-2 .btn-primary,
  .tile-dark-3 .btn-primary { border-color: rgba(255, 255, 255, 0.22); }

  .btn-secondary-pill {
    background: transparent; color: var(--primary);
    border-color: var(--primary);
  }
  .btn-secondary-pill:hover { background: var(--primary); color: var(--on-primary); }

  .btn-store-hero {
    background: var(--primary); color: var(--on-primary);
    font-size: 1.125rem; font-weight: 300; line-height: 1; letter-spacing: 0;
    padding: 14px 28px;
  }
  .btn-store-hero:hover { background: var(--primary-hover); }

  .btn-nav-cta {
    font-size: 0.75rem; line-height: 1; letter-spacing: -0.12px;
    padding: 7px 14px;
  }

  .text-link {
    display: inline-block;
    font-size: 1.0625rem; font-weight: 400; letter-spacing: -0.374px;
    color: var(--primary);
  }
  .text-link:hover { text-decoration: underline; text-underline-offset: 3px; }

  /* ─── Alternating Full-Bleed Tiles ───────────────────────────────────── */
  .tile { border-radius: var(--rounded-none); padding-block: var(--section-pad); }
  .tile-light { background: var(--canvas); color: var(--ink); }
  .tile-parchment { background: var(--canvas-parchment); color: var(--ink); }
  .tile-dark { background: var(--surface-tile-1); color: var(--body-on-dark); }
  .tile-dark-2 { background: var(--surface-tile-2); color: var(--body-on-dark); }
  .tile-dark-3 { background: var(--surface-tile-3); color: var(--body-on-dark); }

  .section-head { text-align: center; max-width: 680px; margin: 0 auto 48px; }
  .section-head h2 {
    font-family: var(--font-display);
    font-size: clamp(1.75rem, 1.4rem + 1.5vw, 2.5rem);
    font-weight: 600; line-height: 1.1; letter-spacing: 0;
    text-wrap: balance; margin-bottom: 12px;
  }
  .section-sub {
    font-family: var(--font-display);
    font-size: clamp(1.125rem, 1rem + 0.6vw, 1.5rem);
    font-weight: 400; line-height: 1.25; letter-spacing: 0.196px;
    color: var(--ink-muted-80); text-wrap: pretty;
  }
  .tile-dark .section-sub,
  .tile-dark-2 .section-sub,
  .tile-dark-3 .section-sub { color: var(--body-muted); }

  /* ─── Hero Gallery Pedestal ──────────────────────────────────────────── */
  .hero { padding-block: 64px var(--section-pad); }
  .hero-gallery { text-align: center; }
  .hero-copy { max-width: 740px; margin: 0 auto; }
  .hero-copy h1 {
    font-family: var(--font-display);
    font-size: clamp(2.125rem, 1.1rem + 3.2vw, 3.5rem);
    font-weight: 600; line-height: 1.07; letter-spacing: -0.28px;
    color: var(--ink); text-wrap: balance; margin-bottom: 16px;
  }
  .hero-sub {
    font-family: var(--font-display);
    font-size: clamp(1.25rem, 1.05rem + 0.8vw, 1.75rem);
    font-weight: 400; line-height: 1.2; letter-spacing: 0.196px;
    color: var(--ink-muted-80); max-width: 600px; margin: 0 auto 28px;
    text-wrap: pretty;
  }
  .hero-actions { display: flex; justify-content: center; gap: 14px; flex-wrap: wrap; margin-bottom: 16px; }
  .hero-note { font-size: 0.875rem; color: var(--ink-muted-48); letter-spacing: -0.224px; }
  .hero-media { margin-top: 48px; display: flex; justify-content: center; }
  .product-render {
    border-radius: var(--rounded-sm);
    box-shadow: var(--product-shadow);
    width: min(100%, 840px);
  }
  .product-render-sm {
    border-radius: var(--rounded-sm);
    box-shadow: var(--product-shadow);
    width: 200px; height: 444px; object-fit: contain;
    background: var(--surface-black);
  }

  /* ─── Trust Strip (Dark Tile) ────────────────────────────────────────── */
  .trust-strip { padding-block: 48px; }
  .trust-inner {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 32px;
  }
  .trust-badge { display: flex; align-items: flex-start; gap: 14px; }
  .trust-icon { color: var(--primary-on-dark); flex-shrink: 0; margin-top: 2px; }
  .trust-badge strong {
    display: block; font-size: 1.0625rem; font-weight: 600;
    line-height: 1.24; letter-spacing: -0.374px; color: var(--body-on-dark);
    margin-bottom: 4px;
  }
  .trust-badge span { font-size: 0.875rem; color: var(--body-muted); letter-spacing: -0.224px; }

  /* ─── Store Utility Cards (Pillars / Sub-page Features) ──────────────── */
  .pillars-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
  .utility-card {
    background: var(--canvas);
    border: 1px solid var(--hairline);
    border-radius: var(--rounded-lg);
    padding: 24px;
    display: flex; flex-direction: column; gap: 10px;
    transition: border-color 0.15s ease-out;
  }
  a.utility-card:hover { border-color: var(--primary); }
  .utility-card-icon { color: var(--ink); display: flex; }
  .utility-card h3 {
    font-size: 1.0625rem; font-weight: 600; line-height: 1.24; letter-spacing: -0.374px;
    color: var(--ink);
  }
  .utility-card p {
    font-size: 0.875rem; line-height: 1.43; letter-spacing: -0.224px;
    color: var(--ink-muted-80); flex: 1;
  }

  /* ─── Editorial Grid (Borderless Typographic Blocks) ─────────────────── */
  .editorial-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px 32px; }
  .editorial-item {
    border-top: 1px solid var(--hairline);
    padding-top: 20px;
    display: flex; flex-direction: column; gap: 8px;
  }
  .editorial-link-item:hover h3 { color: var(--primary); }
  .editorial-icon { color: var(--ink); display: flex; margin-bottom: 4px; }
  .editorial-item h3 {
    font-size: 1.0625rem; font-weight: 600; line-height: 1.24; letter-spacing: -0.374px;
    color: var(--ink); transition: color 0.15s ease-out;
  }
  .editorial-item p {
    font-size: 0.875rem; line-height: 1.43; letter-spacing: -0.224px;
    color: var(--ink-muted-80); flex: 1;
  }

  /* ─── Screenshots Endless Loop Carousel (Dark Tile 2) ─────────────────── */
  .screenshots { overflow-x: clip; }
  .screenshots-header {
    display: flex; align-items: flex-end; justify-content: space-between; gap: 16px;
    margin-bottom: 48px;
  }
  .screenshots-header .section-head { margin: 0 auto; text-align: center; }
  .btn-icon-circular {
    flex-shrink: 0;
    width: 44px; height: 44px; border-radius: 50%; border: 0;
    background: var(--surface-chip-translucent); color: var(--ink);
    display: inline-flex; align-items: center; justify-content: center;
    cursor: pointer; touch-action: manipulation;
    transition: transform 0.12s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.15s ease-out;
  }
  .btn-icon-circular:hover { opacity: 0.9; }
  .btn-icon-circular:active { transform: scale(0.95); }
  .btn-icon-circular:focus-visible { outline: 2px solid var(--primary-focus); outline-offset: 2px; }

  .screenshots-viewport {
    overflow: hidden;
    padding-block: 16px 24px;
    mask-image: linear-gradient(to right, transparent, #000 48px, #000 calc(100% - 48px), transparent);
    -webkit-mask-image: linear-gradient(to right, transparent, #000 48px, #000 calc(100% - 48px), transparent);
  }
  .screenshots-track {
    display: flex; width: max-content;
  }
  .screenshots-group {
    display: flex; gap: 24px; padding-inline-end: 24px;
  }
  .screenshot-item { flex: 0 0 auto; text-align: center; }
  .screenshot-item figcaption {
    font-size: 0.875rem; color: var(--body-muted);
    letter-spacing: -0.224px; margin-top: 14px;
  }
  @keyframes screenshotsLoop {
    from { transform: translate3d(0, 0, 0); }
    to   { transform: translate3d(-50%, 0, 0); }
  }
  @media (prefers-reduced-motion: no-preference) {
    .screenshots-track {
      animation: screenshotsLoop 42s linear infinite;
      will-change: transform;
    }
    .screenshots-viewport:hover .screenshots-track,
    .screenshots-viewport:focus-within .screenshots-track,
    .screenshots-track.is-paused {
      animation-play-state: paused;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .carousel-pause-btn,
    .screenshots-group-clone { display: none; }
    .screenshots-viewport {
      overflow-x: auto; mask-image: none; -webkit-mask-image: none;
      padding-inline: 24px; scrollbar-gutter: stable;
    }
  }

  /* ─── Financial Tools (Dark Tile 3) ───────────────────────────────────── */
  .tools-header {
    display: flex; align-items: flex-end; justify-content: space-between;
    gap: 24px; margin-bottom: 48px; flex-wrap: wrap;
  }
  .tools-header h2 {
    font-family: var(--font-display);
    font-size: clamp(1.75rem, 1.4rem + 1.5vw, 2.5rem);
    font-weight: 600; line-height: 1.1; color: var(--body-on-dark);
    margin-bottom: 8px;
  }
  .tools-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 24px; }
  .tool-category {
    border-top: 1px solid rgba(255, 255, 255, 0.16);
    padding-top: 16px;
  }
  .tool-category h3 {
    font-size: 0.875rem; font-weight: 600; letter-spacing: -0.224px;
    color: var(--primary-on-dark); margin-bottom: 8px;
  }
  .tool-category p {
    font-size: 0.875rem; line-height: 1.43; letter-spacing: -0.224px;
    color: var(--body-muted);
  }

  /* ─── Final CTA (Light Tile) ─────────────────────────────────────────── */
  .cta-gallery {
    text-align: center; display: flex; flex-direction: column;
    align-items: center; gap: 16px; max-width: 620px;
  }
  .cta-logo { border-radius: var(--rounded-lg); box-shadow: var(--product-shadow); margin-bottom: 8px; }
  .cta-gallery h2 {
    font-family: var(--font-display);
    font-size: clamp(1.75rem, 1.4rem + 1.5vw, 2.5rem);
    font-weight: 600; line-height: 1.1; color: var(--ink);
  }
  .cta-gallery .section-sub { margin-bottom: 8px; }

  /* ─── Footer (Parchment) ──────────────────────────────────────────────── */
  .site-footer {
    background: var(--canvas-parchment);
    color: var(--ink-muted-80);
    padding-block: 64px 48px;
  }
  .footer-grid {
    display: grid; grid-template-columns: repeat(5, 1fr); gap: 24px;
    margin-bottom: 40px;
  }
  .footer-col h4 {
    font-size: 0.875rem; font-weight: 600; line-height: 1.29; letter-spacing: -0.224px;
    color: var(--ink); margin-bottom: 10px;
  }
  .footer-col a {
    display: block;
    font-size: 0.875rem; font-weight: 400; line-height: 2.15; letter-spacing: 0;
    color: var(--ink-muted-80);
  }
  .footer-col a:hover { color: var(--primary); text-decoration: underline; text-underline-offset: 2px; }
  .footer-bottom {
    border-top: 1px solid var(--hairline);
    padding-top: 20px;
    font-size: 0.75rem; font-weight: 400; line-height: 1.3; letter-spacing: -0.12px;
    color: var(--ink-muted-48);
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
  }
  .footer-bottom a { color: var(--ink-muted-80); }
  .footer-bottom a:hover { color: var(--primary); }
  .footer-bottom a svg { vertical-align: middle; margin-right: 3px; }

  /* ─── Responsive Breakpoints (DESIGN.md) ──────────────────────────────── */
  @media (min-width: 1441px) {
    .container { max-width: 1120px; }
  }
  @media (max-width: 1068px) {
    .pillars-grid { grid-template-columns: repeat(2, 1fr); }
    .tools-grid { grid-template-columns: repeat(3, 1fr); }
    .footer-grid { grid-template-columns: repeat(3, 1fr); }
  }
  @media (max-width: 833px) {
    .global-nav-toggle { display: inline-flex; }
    .global-nav-links {
      display: none; position: absolute; inset-block-start: 44px; inset-inline: 0;
      background: var(--surface-black); flex-direction: column; align-items: flex-start;
      gap: 0; padding: 8px 24px 16px; border-top: 1px solid rgba(255, 255, 255, 0.12);
    }
    .global-nav-links.is-open { display: flex; }
    .global-nav-links li { width: 100%; }
    .global-nav-links a { display: block; padding: 12px 0; font-size: 0.875rem; }
    .sub-nav-link { display: none; }
    .trust-inner { grid-template-columns: 1fr; gap: 20px; }
    .editorial-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 640px) {
    :root { --section-pad: 48px; }
    .pillars-grid, .editorial-grid, .tools-grid { grid-template-columns: 1fr; }
    .footer-grid { grid-template-columns: repeat(2, 1fr); }
    .hero-media { margin-top: 32px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function escAttr(s) {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

// ─── HTML template ────────────────────────────────────────────────────────────

const SECTION_RENDERERS = {
  hero: heroSection,
  trust_strip: trustStripSection,
  pillars: pillarsSection,
  features: featuresSection,
  screenshots: screenshotsSection,
  tools_teaser: toolsTeaserSection,
  cta: ctaSection,
  footer: footerSection,
};

function template(page) {
  const sectionsHtml = page.sections
    .filter(s => s.type !== 'footer')
    .map(s => {
      const renderer = SECTION_RENDERERS[s.type];
      if (!renderer) throw new Error(`Unknown section type: "${s.type}"`);
      return renderer();
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escAttr(page.title)}</title>
  <meta name="description" content="${escAttr(page.description)}" />
  <link rel="canonical" href="${page.canonical}" />
  <meta property="og:title" content="${escAttr(page.title)}" />
  <meta property="og:description" content="${escAttr(page.description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${page.canonical}" />
  <meta property="og:image" content="${page.ogImage}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escAttr(page.title)}" />
  <meta name="twitter:description" content="${escAttr(page.description)}" />
  <meta name="twitter:image" content="${page.ogImage}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600&display=swap" rel="stylesheet" />
  <style>${CSS}</style>
</head>
<body>
  ${headerNavSection()}
  <main id="main-content" tabindex="-1">
    ${sectionsHtml}
  </main>
  ${footerSection()}
  ${jsonLd(page)}
  ${NAV_SCRIPT}
</body>
</html>`;
}

// ─── File writer ──────────────────────────────────────────────────────────────

function generate() {
  for (const page of PAGES) {
    const dir = page.slug ? path.join(ROOT, page.slug) : ROOT;
    fs.mkdirSync(dir, { recursive: true });
    const outPath = path.join(dir, 'index.html');
    fs.writeFileSync(outPath, template(page), 'utf8');
    console.log(`✓  ${outPath.replace(process.cwd() + '/', '')}`);
  }
  for (const page of SUB_PAGES) {
    const dir = path.join(ROOT, page.slug);
    fs.mkdirSync(dir, { recursive: true });
    const outPath = path.join(dir, 'index.html');
    fs.writeFileSync(outPath, subTemplate(page), 'utf8');
    console.log(`✓  ${outPath.replace(process.cwd() + '/', '')}`);
  }
  console.log(`\nDone - ${PAGES.length + SUB_PAGES.length} page(s) generated.`);
}

function generateSitemap() {
  const SITE = BASE_URL;
  const now = new Date().toISOString().split('T')[0];

  const rootUrls = [
    { loc: `${SITE}/`, prio: '1.0' },
    { loc: `${SITE}/privacy-policy-wa-direct-chat-tools.html`, prio: '0.5' },
  ];

  const aaUrls = PAGES.map(p => ({
    loc: `${SITE}/attendassist/${p.slug}`,
    prio: '0.9',
  }));
  for (const p of SUB_PAGES) {
    aaUrls.push({
      loc: `${SITE}/attendassist/${p.slug}/`,
      prio: p.slug.startsWith('blog/') ? '0.6' : p.slug.startsWith('vs-') ? '0.5' : '0.7',
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...rootUrls, ...aaUrls].map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${now}</lastmod>
    <priority>${u.prio}</priority>
  </url>`).join('\n')}
</urlset>`;

  const sitemapPath = path.join(ROOT, '..', 'sitemap.xml');
  fs.writeFileSync(sitemapPath, xml, 'utf8');
  console.log(`✓  sitemap.xml (${rootUrls.length + aaUrls.length} URLs)`);
}

function updateRobots() {
  const robotsPath = path.join(ROOT, '..', 'robots.txt');
  let robots = fs.readFileSync(robotsPath, 'utf8');
  if (!robots.includes('Sitemap:')) {
    robots += `\nSitemap: ${BASE_URL}/sitemap.xml\n`;
    fs.writeFileSync(robotsPath, robots, 'utf8');
    console.log('✓  robots.txt updated with Sitemap directive');
  }
}

if (require.main === module) {
  generate();
  generateSitemap();
  updateRobots();
}
