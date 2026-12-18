import { FONT_PAIRINGS, radiusPx } from '../styles/tokens.ts';
import type { LandingPageData, PageSection, SceneArtworkId } from '../types/index.ts';
import { escapeHtml, safeColor, safeImageUrl, safeUrl } from './sanitize.ts';

function renderExportSceneSvg(sceneId: SceneArtworkId | undefined, primary: string, accent: string, title: string): string {
  const safeTitle = escapeHtml(title || 'Preview');
  switch (sceneId) {
    case 'architecture':
      return `<svg viewBox="0 0 640 420" class="pf-scene-svg" role="img" aria-label="${safeTitle} architectural elevation">
        <rect width="640" height="420" fill="#0F172A"/>
        <rect x="64" y="130" width="320" height="230" fill="#1E293B"/>
        <rect x="340" y="72" width="236" height="288" fill="#334155"/>
        <rect x="96" y="166" width="108" height="140" fill="#E2E8F0" opacity="0.92"/>
        <rect x="224" y="166" width="92" height="140" fill="${accent}" opacity="0.82"/>
        <rect x="376" y="112" width="164" height="92" fill="#F8FAFC" opacity="0.94"/>
        <rect x="376" y="228" width="164" height="132" fill="#0B1220"/>
        <rect x="40" y="360" width="560" height="12" fill="#CBD5E1"/>
      </svg>`;
    case 'mobile':
      return `<svg viewBox="0 0 640 420" class="pf-scene-svg" role="img" aria-label="${safeTitle} mobile interface">
        <rect width="640" height="420" fill="#0B1220"/>
        <rect x="210" y="34" width="220" height="352" rx="28" fill="#162238" stroke="#334155" stroke-width="2"/>
        <rect x="226" y="64" width="188" height="292" rx="14" fill="#FFFFFF"/>
        <rect x="244" y="88" width="96" height="14" rx="4" fill="${primary}"/>
        <rect x="244" y="114" width="152" height="72" rx="10" fill="${accent}"/>
        <rect x="260" y="136" width="84" height="10" rx="3" fill="#FFFFFF" opacity="0.9"/>
        <rect x="260" y="154" width="56" height="16" rx="3" fill="#FFFFFF"/>
        <rect x="244" y="204" width="152" height="38" rx="8" fill="#F1F5F9"/>
        <rect x="244" y="252" width="152" height="38" rx="8" fill="#F1F5F9"/>
        <rect x="244" y="302" width="152" height="36" rx="8" fill="${primary}"/>
      </svg>`;
    case 'hardware':
      return `<svg viewBox="0 0 640 420" class="pf-scene-svg" role="img" aria-label="${safeTitle} hardware device">
        <rect width="640" height="420" fill="#111827"/>
        <rect x="132" y="86" width="376" height="248" rx="18" fill="#1F2937" stroke="#374151" stroke-width="2"/>
        <circle cx="252" cy="210" r="76" fill="#0B1220" stroke="#4B5563" stroke-width="3"/>
        <circle cx="252" cy="210" r="32" fill="${accent}"/>
        <rect x="366" y="134" width="104" height="62" rx="8" fill="#0B1220"/>
        <rect x="382" y="152" width="72" height="10" rx="3" fill="#E5E7EB"/>
        <rect x="382" y="170" width="46" height="8" rx="3" fill="${accent}"/>
        <rect x="366" y="218" width="104" height="16" rx="4" fill="#374151"/>
        <rect x="366" y="246" width="74" height="16" rx="4" fill="#374151"/>
        <rect x="366" y="274" width="104" height="16" rx="4" fill="#374151"/>
      </svg>`;
    case 'culinary':
      return `<svg viewBox="0 0 640 420" class="pf-scene-svg" role="img" aria-label="${safeTitle} dining layout">
        <rect width="640" height="420" fill="#1C1917"/>
        <circle cx="320" cy="210" r="136" fill="#292524" stroke="#57534E" stroke-width="2"/>
        <circle cx="320" cy="210" r="98" fill="#F5F5F4"/>
        <circle cx="320" cy="210" r="54" fill="${accent}" opacity="0.22"/>
        <rect x="276" y="198" width="88" height="8" rx="4" fill="#1C1917"/>
        <rect x="292" y="216" width="56" height="6" rx="3" fill="${accent}"/>
        <rect x="112" y="96" width="8" height="228" rx="4" fill="#A8A29E"/>
        <rect x="520" y="96" width="8" height="228" rx="4" fill="#A8A29E"/>
      </svg>`;
    case 'academy':
    case 'commerce':
    case 'conference':
    case 'countdown':
    case 'saas':
    default:
      return `<svg viewBox="0 0 640 420" class="pf-scene-svg" role="img" aria-label="${safeTitle} interface preview">
        <rect width="640" height="420" fill="#0B1220"/>
        <rect x="36" y="34" width="568" height="352" rx="12" fill="#10192B" stroke="#22324F" stroke-width="1.5"/>
        <rect x="36" y="34" width="142" height="352" rx="12" fill="#162238"/>
        <rect x="58" y="64" width="84" height="12" rx="4" fill="#FFFFFF" opacity="0.9"/>
        <rect x="58" y="102" width="96" height="24" rx="6" fill="${accent}"/>
        <rect x="58" y="138" width="82" height="14" rx="4" fill="#334155"/>
        <rect x="58" y="164" width="90" height="14" rx="4" fill="#334155"/>
        <rect x="58" y="190" width="70" height="14" rx="4" fill="#334155"/>
        <rect x="206" y="64" width="180" height="16" rx="4" fill="#F8FAFC"/>
        <rect x="206" y="102" width="114" height="74" rx="8" fill="#162238" stroke="#22324F"/>
        <rect x="334" y="102" width="114" height="74" rx="8" fill="#162238" stroke="#22324F"/>
        <rect x="462" y="102" width="114" height="74" rx="8" fill="#162238" stroke="#22324F"/>
        <rect x="224" y="122" width="52" height="10" rx="3" fill="#94A3B8"/>
        <rect x="224" y="142" width="72" height="18" rx="4" fill="#FFFFFF"/>
        <rect x="352" y="122" width="52" height="10" rx="3" fill="#94A3B8"/>
        <rect x="352" y="142" width="72" height="18" rx="4" fill="#FFFFFF"/>
        <rect x="480" y="122" width="52" height="10" rx="3" fill="#94A3B8"/>
        <rect x="480" y="142" width="72" height="18" rx="4" fill="${accent}"/>
        <rect x="206" y="196" width="370" height="162" rx="10" fill="#162238" stroke="#22324F"/>
        <rect x="234" y="294" width="32" height="44" rx="4" fill="#334155"/>
        <rect x="282" y="268" width="32" height="70" rx="4" fill="#334155"/>
        <rect x="330" y="280" width="32" height="58" rx="4" fill="${accent}" opacity="0.7"/>
        <rect x="378" y="246" width="32" height="92" rx="4" fill="${accent}"/>
        <rect x="426" y="260" width="32" height="78" rx="4" fill="#334155"/>
        <rect x="474" y="228" width="32" height="110" rx="4" fill="${accent}"/>
        <rect x="522" y="248" width="32" height="90" rx="4" fill="#475569"/>
      </svg>`;
  }
}

export function generateExportCss(page: LandingPageData): string {
  const primary = safeColor(page.theme.primaryColor, '#0B1220');
  const accent = safeColor(page.theme.accentColor, '#2563EB');
  const bg = safeColor(page.theme.backgroundColor, '#FFFFFF');
  const surface = safeColor(page.theme.surfaceColor, '#F8FAFC');
  const text = safeColor(page.theme.textColor, '#0F172A');
  const muted = safeColor(page.theme.mutedColor, '#475569');
  const radius = radiusPx(page.theme.borderRadius);
  const fonts = FONT_PAIRINGS[page.theme.fontPairing] || FONT_PAIRINGS['jakarta-dm'];

  return `:root {
  --pf-primary: ${primary};
  --pf-accent: ${accent};
  --pf-bg: ${bg};
  --pf-surface: ${surface};
  --pf-text: ${text};
  --pf-muted: ${muted};
  --pf-border: rgba(15, 23, 42, 0.12);
  --pf-radius: ${radius};
  --pf-font-display: ${fonts.display};
  --pf-font-body: ${fonts.body};
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: var(--pf-font-body);
  background: var(--pf-bg);
  color: var(--pf-text);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
img { max-width: 100%; display: block; }
a { color: inherit; text-decoration: none; }
h1, h2, h3, h4 {
  font-family: var(--pf-font-display);
  margin: 0 0 0.75rem;
  line-height: 1.12;
  letter-spacing: -0.02em;
  text-wrap: balance;
}
p { margin: 0 0 1rem; color: var(--pf-muted); }

.pf-container { width: 100%; max-width: 1140px; margin: 0 auto; padding: 0 24px; }
.pf-section { padding: 80px 0; }
.pf-section-surface { background: var(--pf-surface); border-top: 1px solid var(--pf-border); border-bottom: 1px solid var(--pf-border); }
.pf-section-dark { background: var(--pf-primary); color: #F8FAFC; }
.pf-section-dark p { color: #CBD5E1; }

.pf-nav {
  position: sticky; top: 0; z-index: 40;
  background: rgba(255,255,255,0.92); backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--pf-border);
}
.pf-nav-dark { background: rgba(11,18,32,0.9); border-bottom-color: rgba(255,255,255,0.12); color: #FFFFFF; }
.pf-nav-inner { display: flex; align-items: center; justify-content: space-between; gap: 24px; min-height: 68px; }
.pf-brand { font-family: var(--pf-font-display); font-weight: 700; font-size: 1.125rem; white-space: nowrap; }
.pf-nav-links { display: flex; align-items: center; gap: 24px; font-size: 0.925rem; font-weight: 500; }
.pf-nav-links a:hover { text-decoration: underline; text-underline-offset: 4px; }
.pf-menu-btn { display: none; background: transparent; border: 1px solid currentColor; color: inherit; padding: 8px 12px; border-radius: var(--pf-radius); cursor: pointer; }

.pf-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  padding: 12px 24px; font-weight: 600; font-size: 0.95rem;
  border-radius: var(--pf-radius); border: 1px solid transparent;
  cursor: pointer; white-space: nowrap; transition: transform 150ms ease, opacity 150ms ease;
}
.pf-btn:hover { opacity: 0.92; transform: translateY(-1px); }
.pf-btn-primary { background: var(--pf-accent); color: #FFFFFF; }
.pf-btn-secondary { background: transparent; border-color: currentColor; color: inherit; }
.pf-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; }

.pf-kicker { font-size: 0.875rem; font-weight: 600; color: var(--pf-accent); margin-bottom: 12px; display: block; }
.pf-section-dark .pf-kicker { color: #93C5FD; }

.pf-hero-grid { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 48px; align-items: stretch; }
.pf-hero-grid.pf-hero-left .pf-hero-media { order: -1; }
.pf-hero-centered { max-width: 780px; margin: 0 auto; text-align: center; }
.pf-hero-centered .pf-actions { justify-content: center; }
.pf-hero-centered .pf-hero-media { margin-top: 40px; }
.pf-hero h1 { font-size: clamp(2.25rem, 4.2vw, 3.6rem); }
.pf-hero-sub { font-size: 1.125rem; max-width: 58ch; }
.pf-hero-centered .pf-hero-sub { margin-left: auto; margin-right: auto; }
.pf-hero-media img, .pf-scene-svg { width: 100%; height: 100%; object-fit: cover; border-radius: var(--pf-radius); border: 1px solid var(--pf-border); }

.pf-logos { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 24px 36px; padding: 32px 0; }
.pf-logo-item { font-family: var(--pf-font-display); font-weight: 700; font-size: 1rem; color: var(--pf-muted); letter-spacing: -0.01em; }

.pf-section-head { max-width: 680px; margin-bottom: 44px; }
.pf-section-head h2 { font-size: clamp(1.75rem, 3vw, 2.5rem); }

.pf-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
.pf-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
.pf-bento { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
.pf-bento > :first-child { grid-column: span 2; }

.pf-card {
  padding: 28px; border-radius: var(--pf-radius);
  background: var(--pf-bg); border: 1px solid var(--pf-border);
}
.pf-card-featured { border-color: var(--pf-accent); }
.pf-meta { font-size: 0.85rem; color: var(--pf-muted); margin-bottom: 8px; }
.pf-step-num { font-family: var(--pf-font-display); font-size: 1.5rem; font-weight: 700; color: var(--pf-accent); margin-bottom: 10px; font-variant-numeric: tabular-nums; }
.pf-stat-val { font-family: var(--pf-font-display); font-size: clamp(2rem, 3vw, 2.75rem); font-weight: 800; line-height: 1.05; font-variant-numeric: tabular-nums; margin-bottom: 8px; }

.pf-quote { font-size: 1rem; color: var(--pf-text); margin-bottom: 20px; }
.pf-author { display: flex; align-items: center; gap: 12px; }
.pf-avatar { width: 44px; height: 44px; border-radius: 999px; object-fit: cover; flex-shrink: 0; }
.pf-author-name { font-weight: 600; color: var(--pf-text); font-size: 0.95rem; }
.pf-author-role { font-size: 0.82rem; color: var(--pf-muted); }

.pf-price { font-family: var(--pf-font-display); font-size: 2.25rem; font-weight: 800; margin: 12px 0 4px; font-variant-numeric: tabular-nums; }
.pf-list { list-style: none; padding: 0; margin: 20px 0 24px; border-top: 1px solid var(--pf-border); }
.pf-list li { padding: 10px 0; border-bottom: 1px solid var(--pf-border); font-size: 0.92rem; color: var(--pf-text); }

.pf-faq-list { border-top: 1px solid var(--pf-border); max-width: 820px; }
.pf-faq-item { border-bottom: 1px solid var(--pf-border); }
.pf-faq-btn {
  width: 100%; text-align: left; background: none; border: 0; padding: 20px 0;
  font-family: var(--pf-font-display); font-size: 1.05rem; font-weight: 600; color: var(--pf-text);
  display: flex; justify-content: space-between; align-items: center; gap: 16px; cursor: pointer;
}
.pf-faq-panel { padding-bottom: 20px; color: var(--pf-muted); display: none; }
.pf-faq-item[data-open="true"] .pf-faq-panel { display: block; }

.pf-form { display: grid; gap: 14px; }
.pf-input {
  width: 100%; padding: 12px 14px; font-size: 0.95rem; font-family: inherit;
  border-radius: var(--pf-radius); border: 1px solid var(--pf-border); background: var(--pf-bg); color: var(--pf-text);
}
.pf-form-msg { font-size: 0.9rem; margin-top: 6px; min-height: 1.2em; }

.pf-footer { padding: 48px 0; background: var(--pf-primary); color: #CBD5E1; font-size: 0.9rem; }
.pf-footer-inner { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px; align-items: center; }
.pf-footer-brand { color: #FFFFFF; }
.pf-logos-title { padding-top: 24px; margin: 0; }
.pf-stat-label { font-weight: 600; color: #FFFFFF; }
.pf-stat-ctx { font-size: 0.875rem; margin-top: 4px; }
.pf-btn-block { width: 100%; }
.pf-btn-sm { padding: 9px 18px; font-size: 0.875rem; }
.pf-nav-actions { display: flex; align-items: center; gap: 10px; }
.pf-cta-inner { text-align: center; max-width: 740px; }
.pf-cta-actions { justify-content: center; }

@media (max-width: 900px) {
  .pf-hero-grid, .pf-grid-3, .pf-bento { grid-template-columns: 1fr; }
  .pf-bento > :first-child { grid-column: span 1; }
  .pf-grid-2 { grid-template-columns: 1fr; }
  .pf-nav-links { display: none; }
  .pf-nav-links.pf-open {
    display: flex; flex-direction: column; position: absolute; left: 0; right: 0; top: 68px;
    background: var(--pf-bg); color: var(--pf-text); padding: 20px 24px; border-bottom: 1px solid var(--pf-border);
  }
  .pf-menu-btn { display: inline-flex; }
}
`;
}

export function generateExportJs(): string {
  return `(function () {
  var menuBtn = document.querySelector('[data-pf-menu]');
  var navLinks = document.querySelector('[data-pf-nav-links]');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', function () {
      var open = navLinks.classList.toggle('pf-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
  }

  var faqButtons = document.querySelectorAll('[data-pf-faq-btn]');
  faqButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.pf-faq-item');
      if (!item) return;
      var isOpen = item.getAttribute('data-open') === 'true';
      item.setAttribute('data-open', String(!isOpen));
      btn.setAttribute('aria-expanded', String(!isOpen));
      var icon = btn.querySelector('[data-pf-faq-icon]');
      if (icon) icon.textContent = isOpen ? '+' : '-';
    });
  });

  var form = document.querySelector('[data-pf-contact-form]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form.querySelector('[name="name"]') || {}).value || '';
      var email = (form.querySelector('[name="email"]') || {}).value || '';
      var message = (form.querySelector('[name="message"]') || {}).value || '';
      var status = form.querySelector('[data-pf-form-status]');
      if (!name.trim() || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(email.trim()) || !message.trim()) {
        if (status) status.textContent = 'Please complete your name, a valid email address, and your message.';
        return;
      }
      if (status) {
        status.textContent = 'Form validated. Connect your form endpoint or email handler in script.js to deliver submissions.';
      }
    });
  }
})();
`;
}

function renderSectionHtml(section: PageSection, page: LandingPageData): string {
  if (!section.visible) return '';
  const primary = safeColor(page.theme.primaryColor, '#0B1220');
  const accent = safeColor(page.theme.accentColor, '#2563EB');

  switch (section.type) {
    case 'hero': {
      const dark = page.theme.darkHero || page.layoutVariant === 'centered-dark' || page.layoutVariant === 'bold-navy';
      const centered = page.layoutVariant === 'centered-dark' || page.layoutVariant === 'editorial-minimal';
      const left = page.layoutVariant === 'split-left';
      const img = safeImageUrl(section.imageUrl);
      const useScene = section.sceneId && section.sceneId !== 'none';
      const mediaHtml = useScene
        ? `<div class="pf-hero-media">${renderExportSceneSvg(section.sceneId, primary, accent, section.heading || page.title)}</div>`
        : img
          ? `<div class="pf-hero-media"><img src="${escapeHtml(img)}" alt="${escapeHtml(section.imageAlt || page.title)}" referrerpolicy="no-referrer" /></div>`
          : '';
      const copyHtml = `<div class="pf-hero-copy">
        ${section.kicker ? `<span class="pf-kicker">${escapeHtml(section.kicker)}</span>` : ''}
        <h1>${escapeHtml(section.heading || page.title)}</h1>
        ${section.subheading ? `<p class="pf-hero-sub">${escapeHtml(section.subheading)}</p>` : ''}
        <div class="pf-actions">
          ${section.primaryCtaText ? `<a class="pf-btn pf-btn-primary" href="${escapeHtml(safeUrl(section.primaryCtaHref, '#contact'))}">${escapeHtml(section.primaryCtaText)}</a>` : ''}
          ${section.secondaryCtaText ? `<a class="pf-btn pf-btn-secondary" href="${escapeHtml(safeUrl(section.secondaryCtaHref, '#features'))}">${escapeHtml(section.secondaryCtaText)}</a>` : ''}
        </div>
      </div>`;
      return `<section class="pf-section pf-hero ${dark ? 'pf-section-dark' : ''}" id="top">
        <div class="pf-container">
          ${centered
            ? `<div class="pf-hero-centered">${copyHtml}${mediaHtml}</div>`
            : `<div class="pf-hero-grid ${left ? 'pf-hero-left' : ''}">${copyHtml}${mediaHtml}</div>`}
        </div>
      </section>`;
    }

    case 'logos': {
      const items = (section.logos || []).filter(Boolean);
      if (items.length === 0) return '';
      return `<section class="pf-section-surface" aria-label="${escapeHtml(section.heading || 'Trusted organizations')}">
        <div class="pf-container">
          ${section.heading ? `<p class="pf-meta pf-logos-title">${escapeHtml(section.heading)}</p>` : ''}
          <div class="pf-logos">
            ${items.map((name) => `<span class="pf-logo-item">${escapeHtml(name)}</span>`).join('')}
          </div>
        </div>
      </section>`;
    }

    case 'features': {
      const items = section.features || [];
      const gridClass = page.layoutVariant === 'asymmetric-bento' && items.length >= 4
        ? 'pf-bento'
        : items.length === 4 || items.length === 2
          ? 'pf-grid-2'
          : 'pf-grid-3';
      return `<section class="pf-section" id="features">
        <div class="pf-container">
          <div class="pf-section-head">
            ${section.kicker ? `<span class="pf-kicker">${escapeHtml(section.kicker)}</span>` : ''}
            <h2>${escapeHtml(section.heading || 'Capabilities')}</h2>
            ${section.subheading ? `<p>${escapeHtml(section.subheading)}</p>` : ''}
          </div>
          <div class="${gridClass}">
            ${items.map((f) => `<article class="pf-card">
              ${f.meta ? `<div class="pf-meta">${escapeHtml(f.meta)}</div>` : ''}
              <h3>${escapeHtml(f.title)}</h3>
              <p>${escapeHtml(f.description)}</p>
            </article>`).join('')}
          </div>
        </div>
      </section>`;
    }

    case 'howItWorks': {
      const steps = section.steps || [];
      return `<section class="pf-section pf-section-surface" id="process">
        <div class="pf-container">
          <div class="pf-section-head">
            ${section.kicker ? `<span class="pf-kicker">${escapeHtml(section.kicker)}</span>` : ''}
            <h2>${escapeHtml(section.heading || 'How it works')}</h2>
            ${section.subheading ? `<p>${escapeHtml(section.subheading)}</p>` : ''}
          </div>
          <div class="pf-grid-3">
            ${steps.map((s) => `<article class="pf-card">
              <div class="pf-step-num">${escapeHtml(s.number)}</div>
              <h3>${escapeHtml(s.title)}</h3>
              <p>${escapeHtml(s.description)}</p>
            </article>`).join('')}
          </div>
        </div>
      </section>`;
    }

    case 'stats': {
      const stats = section.stats || [];
      return `<section class="pf-section pf-section-dark">
        <div class="pf-container">
          ${section.heading ? `<div class="pf-section-head"><h2>${escapeHtml(section.heading)}</h2></div>` : ''}
          <div class="${stats.length === 2 ? 'pf-grid-2' : 'pf-grid-3'}">
            ${stats.map((st) => `<div>
              <div class="pf-stat-val">${escapeHtml(st.value)}</div>
              <div class="pf-stat-label">${escapeHtml(st.label)}</div>
              <p class="pf-stat-ctx">${escapeHtml(st.context)}</p>
            </div>`).join('')}
          </div>
        </div>
      </section>`;
    }

    case 'testimonials': {
      const items = section.testimonials || [];
      return `<section class="pf-section" id="testimonials">
        <div class="pf-container">
          <div class="pf-section-head">
            ${section.kicker ? `<span class="pf-kicker">${escapeHtml(section.kicker)}</span>` : ''}
            <h2>${escapeHtml(section.heading || 'Customer feedback')}</h2>
          </div>
          <div class="${items.length === 2 ? 'pf-grid-2' : 'pf-grid-3'}">
            ${items.map((t) => {
              const av = safeImageUrl(t.avatarUrl);
              return `<article class="pf-card">
                <p class="pf-quote">&ldquo;${escapeHtml(t.quote)}&rdquo;</p>
                <div class="pf-author">
                  ${av ? `<img class="pf-avatar" src="${escapeHtml(av)}" alt="${escapeHtml(t.author)}" loading="lazy" referrerpolicy="no-referrer" />` : ''}
                  <div>
                    <div class="pf-author-name">${escapeHtml(t.author)}</div>
                    <div class="pf-author-role">${escapeHtml(t.role)} &middot; ${escapeHtml(t.company)}</div>
                  </div>
                </div>
              </article>`;
            }).join('')}
          </div>
        </div>
      </section>`;
    }

    case 'pricing': {
      const tiers = section.pricingTiers || [];
      return `<section class="pf-section pf-section-surface" id="pricing">
        <div class="pf-container">
          <div class="pf-section-head">
            ${section.kicker ? `<span class="pf-kicker">${escapeHtml(section.kicker)}</span>` : ''}
            <h2>${escapeHtml(section.heading || 'Pricing')}</h2>
            ${section.subheading ? `<p>${escapeHtml(section.subheading)}</p>` : ''}
          </div>
          <div class="${tiers.length === 2 ? 'pf-grid-2' : 'pf-grid-3'}">
            ${tiers.map((tier) => `<article class="pf-card ${tier.highlighted ? 'pf-card-featured' : ''}">
              <div class="pf-meta">${escapeHtml(tier.audience)}</div>
              <h3>${escapeHtml(tier.name)}</h3>
              <div class="pf-price">${escapeHtml(tier.price)} <span class="pf-meta">${escapeHtml(tier.cadence)}</span></div>
              <p>${escapeHtml(tier.description)}</p>
              <ul class="pf-list">
                ${(tier.features || []).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
              </ul>
              <a class="pf-btn pf-btn-block ${tier.highlighted ? 'pf-btn-primary' : 'pf-btn-secondary'}" href="#contact">${escapeHtml(tier.ctaText)}</a>
            </article>`).join('')}
          </div>
        </div>
      </section>`;
    }

    case 'faq': {
      const faqs = section.faqs || [];
      return `<section class="pf-section" id="faq">
        <div class="pf-container">
          <div class="pf-section-head">
            ${section.kicker ? `<span class="pf-kicker">${escapeHtml(section.kicker)}</span>` : ''}
            <h2>${escapeHtml(section.heading || 'Frequently asked questions')}</h2>
          </div>
          <div class="pf-faq-list">
            ${faqs.map((faq, idx) => `<div class="pf-faq-item" data-open="${idx === 0 ? 'true' : 'false'}">
              <button type="button" class="pf-faq-btn" data-pf-faq-btn aria-expanded="${idx === 0 ? 'true' : 'false'}">
                <span>${escapeHtml(faq.question)}</span>
                <span data-pf-faq-icon aria-hidden="true">${idx === 0 ? '-' : '+'}</span>
              </button>
              <div class="pf-faq-panel">${escapeHtml(faq.answer)}</div>
            </div>`).join('')}
          </div>
        </div>
      </section>`;
    }

    case 'cta':
      return `<section class="pf-section pf-section-dark">
        <div class="pf-container pf-cta-inner">
          <h2>${escapeHtml(section.heading || 'Ready to get started?')}</h2>
          ${section.subheading ? `<p>${escapeHtml(section.subheading)}</p>` : ''}
          <div class="pf-actions pf-cta-actions">
            ${section.primaryCtaText ? `<a class="pf-btn pf-btn-primary" href="${escapeHtml(safeUrl(section.primaryCtaHref, '#contact'))}">${escapeHtml(section.primaryCtaText)}</a>` : ''}
          </div>
        </div>
      </section>`;

    case 'contact':
      return `<section class="pf-section pf-section-surface" id="contact">
        <div class="pf-container pf-grid-2">
          <div>
            ${section.kicker ? `<span class="pf-kicker">${escapeHtml(section.kicker)}</span>` : ''}
            <h2>${escapeHtml(section.heading || 'Get in touch')}</h2>
            ${section.subheading ? `<p>${escapeHtml(section.subheading)}</p>` : ''}
            ${section.contactEmail ? `<p><strong>Email:</strong> ${escapeHtml(section.contactEmail)}</p>` : ''}
            ${section.contactPhone ? `<p><strong>Phone:</strong> ${escapeHtml(section.contactPhone)}</p>` : ''}
            ${section.contactAddress ? `<p><strong>Location:</strong> ${escapeHtml(section.contactAddress)}</p>` : ''}
          </div>
          <form class="pf-form pf-card" data-pf-contact-form novalidate>
            <input class="pf-input" type="text" name="name" placeholder="Your name" required />
            <input class="pf-input" type="email" name="email" placeholder="Work email" required />
            <textarea class="pf-input" name="message" rows="4" placeholder="How can we help?" required></textarea>
            <button type="submit" class="pf-btn pf-btn-primary">${escapeHtml(section.primaryCtaText || 'Send message')}</button>
            <div class="pf-form-msg" data-pf-form-status aria-live="polite"></div>
          </form>
        </div>
      </section>`;

    case 'footer':
      return `<footer class="pf-footer">
        <div class="pf-container pf-footer-inner">
          <strong class="pf-footer-brand">${escapeHtml(section.brandName || page.title)}</strong>
          <span>${escapeHtml(section.footerNote || `© ${new Date().getFullYear()} ${page.title}. All rights reserved.`)}</span>
        </div>
      </footer>`;
  }
}

export function generateExportHtml(page: LandingPageData, options?: { inlineAssets?: boolean; nonce?: string }): string {
  const fonts = FONT_PAIRINGS[page.theme.fontPairing] || FONT_PAIRINGS['jakarta-dm'];
  const darkNav = page.theme.darkHero || page.layoutVariant === 'centered-dark' || page.layoutVariant === 'bold-navy';
  const hero = page.sections.find((s) => s.type === 'hero');
  const brand = hero?.brandName || page.title;
  const hasFeatures = page.sections.some((s) => s.type === 'features' && s.visible);
  const hasPricing = page.sections.some((s) => s.type === 'pricing' && s.visible);
  const hasFaq = page.sections.some((s) => s.type === 'faq' && s.visible);
  const hasContact = page.sections.some((s) => s.type === 'contact' && s.visible);

  const seoTitle = page.seo?.title || page.title;
  const seoDesc = page.seo?.description || hero?.subheading || page.title;
  const nonceAttr = options?.nonce ? ` nonce="${escapeHtml(options.nonce)}"` : '';
  const cssBlock = options?.inlineAssets
    ? `<style>${generateExportCss(page)}</style>`
    : `<link rel="stylesheet" href="styles.css" />`;
  const jsBlock = options?.inlineAssets
    ? `<script${nonceAttr}>${generateExportJs()}</script>`
    : `<script src="script.js" defer></script>`;

  const sectionsHtml = page.sections.map((s) => renderSectionHtml(s, page)).join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(seoTitle)}</title>
  <meta name="description" content="${escapeHtml(seoDesc)}" />
  ${page.seo?.keywords ? `<meta name="keywords" content="${escapeHtml(page.seo.keywords)}" />` : ''}
  <meta property="og:title" content="${escapeHtml(page.seo?.ogTitle || seoTitle)}" />
  <meta property="og:description" content="${escapeHtml(page.seo?.ogDescription || seoDesc)}" />
  <meta property="og:type" content="website" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?${fonts.googleImport}&display=swap" rel="stylesheet" />
  ${cssBlock}
</head>
<body>
  <header class="pf-nav ${darkNav ? 'pf-nav-dark' : ''}">
    <div class="pf-container pf-nav-inner">
      <a href="#top" class="pf-brand">${escapeHtml(brand)}</a>
      <nav class="pf-nav-links" data-pf-nav-links aria-label="Primary navigation">
        ${hasFeatures ? '<a href="#features">Features</a>' : ''}
        ${hasPricing ? '<a href="#pricing">Pricing</a>' : ''}
        ${hasFaq ? '<a href="#faq">FAQ</a>' : ''}
        ${hasContact ? '<a href="#contact">Contact</a>' : ''}
      </nav>
      <div class="pf-nav-actions">
        ${hero?.primaryCtaText ? `<a class="pf-btn pf-btn-primary pf-btn-sm" href="${escapeHtml(safeUrl(hero.primaryCtaHref, '#contact'))}">${escapeHtml(hero.primaryCtaText)}</a>` : ''}
        <button type="button" class="pf-menu-btn" data-pf-menu aria-expanded="false" aria-label="Toggle menu">Menu</button>
      </div>
    </div>
  </header>
  <main>
    ${sectionsHtml}
  </main>
  ${jsBlock}
</body>
</html>`;
}

export function generatePlainTextCopy(page: LandingPageData): string {
  const lines: string[] = [
    `PAGE TITLE: ${page.title}`,
    `SEO TITLE: ${page.seo?.title || page.title}`,
    `SEO DESCRIPTION: ${page.seo?.description || ''}`,
    '',
  ];
  for (const s of page.sections) {
    if (!s.visible) continue;
    lines.push(`--- ${s.label.toUpperCase()} ---`);
    if (s.kicker) lines.push(s.kicker);
    if (s.heading) lines.push(s.heading);
    if (s.subheading) lines.push(s.subheading);
    if (s.primaryCtaText) lines.push(`CTA: ${s.primaryCtaText}`);
    if (s.features?.length) {
      for (const f of s.features) lines.push(`- ${f.title}: ${f.description}`);
    }
    if (s.steps?.length) {
      for (const st of s.steps) lines.push(`${st.number}. ${st.title}: ${st.description}`);
    }
    if (s.stats?.length) {
      for (const st of s.stats) lines.push(`${st.value} — ${st.label} (${st.context})`);
    }
    if (s.testimonials?.length) {
      for (const t of s.testimonials) lines.push(`"${t.quote}" — ${t.author}, ${t.role}, ${t.company}`);
    }
    if (s.faqs?.length) {
      for (const fq of s.faqs) lines.push(`Q: ${fq.question}\nA: ${fq.answer}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}
