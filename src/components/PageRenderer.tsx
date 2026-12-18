import { useState } from 'react';
import type { CSSProperties } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { FONT_PAIRINGS, radiusPx } from '../styles/tokens.ts';
import type { LandingPageData, PageSection } from '../types/index.ts';
import { safeColor, safeUrl } from '../utils/sanitize.ts';
import { SafeImage } from './SafeImage.tsx';
import { SceneArtwork } from './SceneArtwork.tsx';

interface PageRendererProps {
  page: LandingPageData;
  interactive?: boolean;
  selectedSectionId?: string | null;
  onSelectSection?: (id: string) => void;
  onInlineEdit?: (sectionId: string, field: 'heading' | 'subheading', value: string) => void;
  compact?: boolean;
}

export function PageRenderer({
  page,
  interactive = false,
  selectedSectionId = null,
  onSelectSection,
  onInlineEdit,
  compact = false,
}: PageRendererProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [contactMsg, setContactMsg] = useState<string>('');

  const primary = safeColor(page.theme.primaryColor, '#0B1220');
  const accent = safeColor(page.theme.accentColor, '#2563EB');
  const bg = safeColor(page.theme.backgroundColor, '#FFFFFF');
  const surface = safeColor(page.theme.surfaceColor, '#F8FAFC');
  const text = safeColor(page.theme.textColor, '#0F172A');
  const muted = safeColor(page.theme.mutedColor, '#475569');
  const radius = radiusPx(page.theme.borderRadius);
  const fonts = FONT_PAIRINGS[page.theme.fontPairing] || FONT_PAIRINGS['jakarta-dm'];

  const hero = page.sections.find((s) => s.type === 'hero');
  const brand = hero?.brandName || page.title;
  const darkHero = page.theme.darkHero || page.layoutVariant === 'centered-dark' || page.layoutVariant === 'bold-navy';

  const rootVars = {
    '--tpl-primary': primary,
    '--tpl-accent': accent,
    '--tpl-bg': bg,
    '--tpl-surface': surface,
    '--tpl-text': text,
    '--tpl-muted': muted,
    '--tpl-radius': radius,
    '--tpl-font-display': fonts.display,
    '--tpl-font-body': fonts.body,
    backgroundColor: bg,
    color: text,
    fontFamily: fonts.body,
  } as CSSProperties;

  const visibleSections = compact
    ? page.sections.filter((s) => s.visible).slice(0, 3)
    : page.sections.filter((s) => s.visible);

  const wrapSection = (section: PageSection, content: React.ReactNode) => {
    const isSelected = interactive && selectedSectionId === section.id;
    return (
      <div
        key={section.id}
        onClick={interactive && onSelectSection ? () => onSelectSection(section.id) : undefined}
        className={`relative transition-shadow ${
          interactive
            ? isSelected
              ? 'ring-2 ring-inset ring-blue-600'
              : 'hover:ring-1 hover:ring-inset hover:ring-blue-400/70 cursor-pointer'
            : ''
        }`}
      >
        {isSelected && (
          <span className="absolute top-2 left-2 z-20 px-2 py-0.5 text-[11px] font-medium bg-blue-600 text-white rounded pointer-events-none">
            {section.label}
          </span>
        )}
        {content}
      </div>
    );
  };

  const renderMedia = (section: PageSection) => {
    if (section.sceneId && section.sceneId !== 'none') {
      return (
        <div className="w-full h-full min-h-[220px] overflow-hidden border border-slate-900/10 rounded-[var(--tpl-radius)]">
          <SceneArtwork
            sceneId={section.sceneId}
            primaryColor={primary}
            accentColor={accent}
            title={section.heading || page.title}
            className="w-full h-full object-cover"
          />
        </div>
      );
    }
    if (section.imageUrl) {
      return (
        <div className="w-full h-full min-h-[220px] overflow-hidden border border-slate-900/10 rounded-[var(--tpl-radius)]">
          <SafeImage
            src={section.imageUrl}
            alt={section.imageAlt || page.title}
            eager
            className="w-full h-full object-cover"
          />
        </div>
      );
    }
    return null;
  };

  const renderSection = (section: PageSection) => {
    const padY = compact ? 'py-8' : 'py-16 @2xl:py-20';

    switch (section.type) {
      case 'hero': {
        const centered = page.layoutVariant === 'centered-dark' || page.layoutVariant === 'editorial-minimal';
        const left = page.layoutVariant === 'split-left';
        const media = renderMedia(section);

        const copyBlock = (
          <div className={`flex flex-col justify-center ${centered ? 'items-center text-center mx-auto max-w-2xl' : ''}`}>
            {section.kicker && (
              <p className={`text-sm font-semibold mb-3 ${darkHero ? 'text-blue-300' : 'text-[var(--tpl-accent)]'}`}>
                {section.kicker}
              </p>
            )}
            <h1
              contentEditable={interactive && !compact && Boolean(onInlineEdit)}
              suppressContentEditableWarning
              onBlur={(e) => onInlineEdit?.(section.id, 'heading', e.currentTarget.textContent || '')}
              className={`${fonts.displayClass} font-bold tracking-tight leading-[1.08] ${
                compact ? 'text-2xl' : 'text-3xl @xl:text-5xl'
              } ${darkHero ? 'text-white' : 'text-[var(--tpl-text)]'} ${
                interactive && !compact ? 'outline-none focus:ring-1 focus:ring-blue-400 rounded px-0.5' : ''
              }`}
            >
              {section.heading || page.title}
            </h1>
            {section.subheading && (
              <p
                contentEditable={interactive && !compact && Boolean(onInlineEdit)}
                suppressContentEditableWarning
                onBlur={(e) => onInlineEdit?.(section.id, 'subheading', e.currentTarget.textContent || '')}
                className={`mt-4 leading-relaxed max-w-[58ch] ${compact ? 'text-xs' : 'text-base @xl:text-lg'} ${
                  darkHero ? 'text-slate-300' : 'text-[var(--tpl-muted)]'
                } ${interactive && !compact ? 'outline-none focus:ring-1 focus:ring-blue-400 rounded px-0.5' : ''}`}
              >
                {section.subheading}
              </p>
            )}
            <div className={`flex flex-wrap gap-3 ${compact ? 'mt-4' : 'mt-7'} ${centered ? 'justify-center' : ''}`}>
              {section.primaryCtaText && (
                <a
                  href={interactive ? undefined : safeUrl(section.primaryCtaHref, '#contact')}
                  onClick={interactive ? (e) => e.preventDefault() : undefined}
                  className={`inline-flex items-center justify-center font-semibold text-white bg-[var(--tpl-accent)] rounded-[var(--tpl-radius)] whitespace-nowrap transition-opacity hover:opacity-90 ${
                    compact ? 'px-3 py-1.5 text-xs' : 'px-5 py-2.5 text-sm'
                  }`}
                >
                  {section.primaryCtaText}
                </a>
              )}
              {section.secondaryCtaText && (
                <a
                  href={interactive ? undefined : safeUrl(section.secondaryCtaHref, '#features')}
                  onClick={interactive ? (e) => e.preventDefault() : undefined}
                  className={`inline-flex items-center justify-center font-semibold rounded-[var(--tpl-radius)] border whitespace-nowrap transition-opacity hover:opacity-80 ${
                    darkHero ? 'border-slate-500 text-white' : 'border-slate-300 text-[var(--tpl-text)]'
                  } ${compact ? 'px-3 py-1.5 text-xs' : 'px-5 py-2.5 text-sm'}`}
                >
                  {section.secondaryCtaText}
                </a>
              )}
            </div>
          </div>
        );

        return wrapSection(
          section,
          <section
            className={`${padY} px-6 ${darkHero ? 'bg-[var(--tpl-primary)] text-white' : 'bg-[var(--tpl-bg)]'}`}
          >
            <div className="max-w-5xl mx-auto">
              {centered ? (
                <div>
                  {copyBlock}
                  {media && <div className={`${compact ? 'mt-5 max-h-36' : 'mt-10 aspect-[16/10] max-w-4xl mx-auto'}`}>{media}</div>}
                </div>
              ) : (
                <div className={`grid gap-8 items-stretch ${compact ? 'grid-cols-2' : 'grid-cols-1 @2xl:grid-cols-2 @2xl:gap-12'}`}>
                  <div className={left ? '@2xl:order-2' : ''}>{copyBlock}</div>
                  {media && (
                    <div className={`${left ? '@2xl:order-1' : ''} ${compact ? 'max-h-40' : 'aspect-[4/3] @2xl:aspect-auto'}`}>
                      {media}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        );
      }

      case 'logos': {
        const items = (section.logos || []).filter(Boolean);
        return wrapSection(
          section,
          <section className={`px-6 ${compact ? 'py-4' : 'py-9'} bg-[var(--tpl-surface)] border-y border-slate-900/10`}>
            <div className="max-w-5xl mx-auto">
              {section.heading && !compact && (
                <p className="text-xs font-medium text-[var(--tpl-muted)] mb-4">{section.heading}</p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
                {items.map((logo, idx) => (
                  <span
                    key={`${logo}-${idx}`}
                    className={`${fonts.displayClass} font-bold tracking-tight text-[var(--tpl-muted)] ${
                      compact ? 'text-[11px]' : 'text-sm sm:text-base'
                    }`}
                  >
                    {logo}
                  </span>
                ))}
              </div>
            </div>
          </section>
        );
      }

      case 'features': {
        const items = section.features || [];
        const isBento = page.layoutVariant === 'asymmetric-bento' && items.length >= 4;
        const gridCols = isBento
          ? 'grid-cols-1 @2xl:grid-cols-3'
          : items.length === 2 || items.length === 4
            ? 'grid-cols-1 @xl:grid-cols-2'
            : 'grid-cols-1 @xl:grid-cols-3';

        return wrapSection(
          section,
          <section className={`${padY} px-6 bg-[var(--tpl-bg)]`}>
            <div className="max-w-5xl mx-auto">
              <div className={`max-w-2xl ${compact ? 'mb-4' : 'mb-10'}`}>
                {section.kicker && (
                  <p className="text-xs font-semibold text-[var(--tpl-accent)] mb-2">{section.kicker}</p>
                )}
                <h2 className={`${fonts.displayClass} font-bold tracking-tight ${compact ? 'text-base' : 'text-2xl @xl:text-4xl'}`}>
                  {section.heading}
                </h2>
                {section.subheading && !compact && (
                  <p className="mt-3 text-base text-[var(--tpl-muted)]">{section.subheading}</p>
                )}
              </div>
              <div className={`grid gap-5 ${compact ? 'grid-cols-2 gap-3' : gridCols}`}>
                {(compact ? items.slice(0, 2) : items).map((f, idx) => (
                  <article
                    key={f.id}
                    className={`border border-slate-900/10 bg-[var(--tpl-bg)] rounded-[var(--tpl-radius)] ${
                      compact ? 'p-3' : 'p-6'
                    } ${!compact && isBento && idx === 0 ? '@2xl:col-span-2 bg-[var(--tpl-surface)]' : ''}`}
                  >
                    {f.meta && (
                      <p className="text-xs font-mono tabular-nums text-[var(--tpl-accent)] mb-2">{f.meta}</p>
                    )}
                    <h3 className={`${fonts.displayClass} font-semibold ${compact ? 'text-xs' : 'text-lg'}`}>
                      {f.title}
                    </h3>
                    <p className={`mt-1.5 text-[var(--tpl-muted)] ${compact ? 'text-[11px] line-clamp-2' : 'text-sm leading-relaxed'}`}>
                      {f.description}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      }

      case 'howItWorks':
        return wrapSection(
          section,
          <section className={`${padY} px-6 bg-[var(--tpl-surface)] border-y border-slate-900/10`}>
            <div className="max-w-5xl mx-auto">
              <div className="max-w-2xl mb-10">
                {section.kicker && <p className="text-xs font-semibold text-[var(--tpl-accent)] mb-2">{section.kicker}</p>}
                <h2 className={`${fonts.displayClass} font-bold tracking-tight text-2xl @xl:text-4xl`}>
                  {section.heading}
                </h2>
              </div>
              <div className="grid grid-cols-1 @2xl:grid-cols-3 gap-6">
                {(section.steps || []).map((step) => (
                  <article key={step.id} className="p-6 bg-[var(--tpl-bg)] border border-slate-900/10 rounded-[var(--tpl-radius)]">
                    <p className={`${fonts.displayClass} text-2xl font-bold tabular-nums text-[var(--tpl-accent)] mb-3`}>
                      {step.number}
                    </p>
                    <h3 className={`${fonts.displayClass} text-lg font-semibold`}>{step.title}</h3>
                    <p className="mt-2 text-sm text-[var(--tpl-muted)] leading-relaxed">{step.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );

      case 'stats':
        return wrapSection(
          section,
          <section className={`${padY} px-6 bg-[var(--tpl-primary)] text-white`}>
            <div className="max-w-5xl mx-auto">
              {section.heading && (
                <h2 className={`${fonts.displayClass} text-xl @xl:text-3xl font-bold tracking-tight mb-10`}>
                  {section.heading}
                </h2>
              )}
              <div className={`grid gap-8 ${(section.stats?.length || 0) === 2 ? '@xl:grid-cols-2' : '@xl:grid-cols-3'}`}>
                {(section.stats || []).map((st) => (
                  <div key={st.id} className="border-t border-white/15 pt-5">
                    <p className={`${fonts.displayClass} text-3xl @xl:text-4xl font-bold tabular-nums text-white`}>
                      {st.value}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-blue-200">{st.label}</p>
                    <p className="mt-1 text-xs text-slate-300">{st.context}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'testimonials':
        return wrapSection(
          section,
          <section className={`${padY} px-6 bg-[var(--tpl-bg)]`}>
            <div className="max-w-5xl mx-auto">
              <div className="max-w-2xl mb-10">
                {section.kicker && <p className="text-xs font-semibold text-[var(--tpl-accent)] mb-2">{section.kicker}</p>}
                <h2 className={`${fonts.displayClass} text-2xl @xl:text-4xl font-bold tracking-tight`}>
                  {section.heading}
                </h2>
              </div>
              <div className={`grid gap-6 ${(section.testimonials?.length || 0) === 2 ? '@2xl:grid-cols-2' : '@2xl:grid-cols-3'}`}>
                {(section.testimonials || []).map((t) => (
                  <article key={t.id} className="p-6 border border-slate-900/10 rounded-[var(--tpl-radius)] flex flex-col justify-between gap-6">
                    <p className="text-sm sm:text-base leading-relaxed text-[var(--tpl-text)]">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <div className="flex items-center gap-3">
                      {t.avatarUrl && (
                        <SafeImage
                          src={t.avatarUrl}
                          alt={t.author}
                          className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-900/10"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--tpl-text)] truncate">{t.author}</p>
                        <p className="text-xs text-[var(--tpl-muted)] truncate">
                          {t.role} · {t.company}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );

      case 'pricing':
        return wrapSection(
          section,
          <section className={`${padY} px-6 bg-[var(--tpl-surface)] border-y border-slate-900/10`}>
            <div className="max-w-5xl mx-auto">
              <div className="max-w-2xl mb-10">
                {section.kicker && <p className="text-xs font-semibold text-[var(--tpl-accent)] mb-2">{section.kicker}</p>}
                <h2 className={`${fonts.displayClass} text-2xl @xl:text-4xl font-bold tracking-tight`}>{section.heading}</h2>
                {section.subheading && <p className="mt-2 text-base text-[var(--tpl-muted)]">{section.subheading}</p>}
              </div>
              <div className={`grid gap-6 ${(section.pricingTiers?.length || 0) === 2 ? '@2xl:grid-cols-2' : '@2xl:grid-cols-3'}`}>
                {(section.pricingTiers || []).map((tier) => (
                  <article
                    key={tier.id}
                    className={`p-6 bg-[var(--tpl-bg)] rounded-[var(--tpl-radius)] border flex flex-col ${
                      tier.highlighted ? 'border-[var(--tpl-accent)]' : 'border-slate-900/10'
                    }`}
                  >
                    <p className="text-xs text-[var(--tpl-muted)]">{tier.audience}</p>
                    <h3 className={`${fonts.displayClass} text-xl font-bold mt-1`}>{tier.name}</h3>
                    <div className="mt-3 flex items-baseline gap-1">
                      <span className={`${fonts.displayClass} text-3xl font-bold tabular-nums`}>{tier.price}</span>
                      <span className="text-xs text-[var(--tpl-muted)]">{tier.cadence}</span>
                    </div>
                    <p className="mt-2 text-sm text-[var(--tpl-muted)]">{tier.description}</p>
                    <ul className="mt-5 pt-4 border-t border-slate-900/10 space-y-2.5 text-sm flex-1">
                      {(tier.features || []).map((feat, idx) => (
                        <li key={idx} className="text-[var(--tpl-text)]">
                          {feat}
                        </li>
                      ))}
                    </ul>
                    <a
                      href={interactive ? undefined : '#contact'}
                      onClick={interactive ? (e) => e.preventDefault() : undefined}
                      className={`mt-6 inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold rounded-[var(--tpl-radius)] whitespace-nowrap ${
                        tier.highlighted
                          ? 'bg-[var(--tpl-accent)] text-white'
                          : 'border border-slate-300 text-[var(--tpl-text)]'
                      }`}
                    >
                      {tier.ctaText}
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );

      case 'faq':
        return wrapSection(
          section,
          <section className={`${padY} px-6 bg-[var(--tpl-bg)]`}>
            <div className="max-w-3xl mx-auto">
              {section.kicker && <p className="text-xs font-semibold text-[var(--tpl-accent)] mb-2">{section.kicker}</p>}
              <h2 className={`${fonts.displayClass} text-2xl @xl:text-4xl font-bold tracking-tight mb-8`}>
                {section.heading}
              </h2>
              <div className="border-t border-slate-900/10 divide-y divide-slate-900/10">
                {(section.faqs || []).map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenFaqId(isOpen ? null : faq.id);
                        }}
                        className="w-full py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm @xl:text-base text-[var(--tpl-text)]"
                      >
                        <span>{faq.question}</span>
                        {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                      </button>
                      {isOpen && <p className="pb-4 text-sm text-[var(--tpl-muted)] leading-relaxed">{faq.answer}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case 'cta':
        return wrapSection(
          section,
          <section className={`${padY} px-6 bg-[var(--tpl-primary)] text-white`}>
            <div className="max-w-3xl mx-auto text-center">
              <h2 className={`${fonts.displayClass} text-2xl @xl:text-4xl font-bold tracking-tight`}>{section.heading}</h2>
              {section.subheading && <p className="mt-3 text-base text-slate-300">{section.subheading}</p>}
              {section.primaryCtaText && (
                <div className="mt-7">
                  <a
                    href={interactive ? undefined : safeUrl(section.primaryCtaHref, '#contact')}
                    onClick={interactive ? (e) => e.preventDefault() : undefined}
                    className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-white bg-[var(--tpl-accent)] rounded-[var(--tpl-radius)] whitespace-nowrap"
                  >
                    {section.primaryCtaText}
                  </a>
                </div>
              )}
            </div>
          </section>
        );

      case 'contact':
        return wrapSection(
          section,
          <section className={`${padY} px-6 bg-[var(--tpl-surface)] border-t border-slate-900/10`}>
            <div className="max-w-5xl mx-auto grid grid-cols-1 @2xl:grid-cols-2 gap-10">
              <div>
                {section.kicker && <p className="text-xs font-semibold text-[var(--tpl-accent)] mb-2">{section.kicker}</p>}
                <h2 className={`${fonts.displayClass} text-2xl @xl:text-4xl font-bold tracking-tight`}>{section.heading}</h2>
                {section.subheading && <p className="mt-3 text-sm @xl:text-base text-[var(--tpl-muted)]">{section.subheading}</p>}
                <div className="mt-6 space-y-2 text-sm text-[var(--tpl-text)]">
                  {section.contactEmail && <p>Email: {section.contactEmail}</p>}
                  {section.contactPhone && <p>Phone: {section.contactPhone}</p>}
                  {section.contactAddress && <p>Location: {section.contactAddress}</p>}
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setContactMsg('Preview form only — wire a backend form endpoint in exported script.js to receive messages.');
                }}
                onClick={(e) => e.stopPropagation()}
                className="p-6 bg-[var(--tpl-bg)] border border-slate-900/10 rounded-[var(--tpl-radius)] space-y-3"
              >
                <input
                  type="text"
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-[var(--tpl-radius)] bg-white text-slate-900"
                />
                <input
                  type="email"
                  placeholder="Work email"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-[var(--tpl-radius)] bg-white text-slate-900"
                />
                <textarea
                  rows={3}
                  placeholder="Project details"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-[var(--tpl-radius)] bg-white text-slate-900"
                />
                <button
                  type="submit"
                  className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-[var(--tpl-accent)] rounded-[var(--tpl-radius)]"
                >
                  {section.primaryCtaText || 'Send Message'}
                </button>
                {contactMsg && <p className="text-xs text-[var(--tpl-muted)]">{contactMsg}</p>}
              </form>
            </div>
          </section>
        );

      case 'footer':
        return wrapSection(
          section,
          <footer className="px-6 py-8 bg-[var(--tpl-primary)] text-slate-300 border-t border-white/10">
            <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
              <span className={`${fonts.displayClass} font-bold text-white`}>{section.brandName || brand}</span>
              <span>{section.footerNote || `© ${new Date().getFullYear()} ${brand}.`}</span>
            </div>
          </footer>
        );
    }
  };

  return (
    <div style={rootVars} className="@container w-full overflow-x-clip">
      {/* Generated page top bar */}
      <div
        className={`px-6 border-b ${
          darkHero
            ? 'bg-[var(--tpl-primary)] border-white/10 text-white'
            : 'bg-[var(--tpl-bg)] border-slate-900/10 text-[var(--tpl-text)]'
        }`}
      >
        <div className={`max-w-5xl mx-auto flex items-center justify-between gap-6 ${compact ? 'h-10' : 'h-16'}`}>
          <span className={`${fonts.displayClass} font-bold tracking-tight whitespace-nowrap ${compact ? 'text-xs' : 'text-base'}`}>
            {brand}
          </span>
          {!compact && (
            <div className="hidden @xl:flex items-center gap-6 text-xs font-medium opacity-80">
              <span>Features</span>
              <span>Process</span>
              <span>FAQ</span>
              <span>Contact</span>
            </div>
          )}
          <span
            className={`font-semibold text-white bg-[var(--tpl-accent)] rounded-[var(--tpl-radius)] whitespace-nowrap ${
              compact ? 'px-2 py-0.5 text-[10px]' : 'px-3.5 py-1.5 text-xs'
            }`}
          >
            {hero?.primaryCtaText || 'Get Started'}
          </span>
        </div>
      </div>

      {visibleSections.map((section) => renderSection(section))}
    </div>
  );
}
