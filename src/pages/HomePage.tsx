import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { HOME_FAQS, HOME_TESTIMONIALS, MALE_MEDIA } from '../config/constants.ts';
import { BUILTIN_TEMPLATES, templateToLandingPage } from '../data/templates.ts';
import { useAuth } from '../hooks/useAuth.tsx';
import { api, ApiError } from '../services/api.ts';
import type { LandingPageData, TemplateItem } from '../types/index.ts';
import { isValidEmail } from '../utils/sanitize.ts';
import { PageRenderer } from '../components/PageRenderer.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

interface HomePageProps {
  navigate: (to: string) => void;
  onOpenInEditor: (page: LandingPageData) => void;
}

const PREVIEW_TEMPLATE_IDS = ['tpl_kestrel_saas', 'tpl_harborstone_realestate', 'tpl_kanso_product'];
const TRUSTED_BRANDS = [
  'Northline Logistics',
  'Kestrel Cloud',
  'Harborstone Realty',
  'Bramwell Studio',
  'Alderbrook Advisory',
  'Oakridge Mechanical',
];

export function HomePage({ navigate, onOpenInEditor }: HomePageProps) {
  const { siteSettings, status } = useAuth();
  const [previewIdx, setPreviewIdx] = useState(0);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<{ status: 'idle' | 'loading' | 'success' | 'error'; message: string }>({
    status: 'idle',
    message: '',
  });

  const previewTemplates = PREVIEW_TEMPLATE_IDS
    .map((id) => BUILTIN_TEMPLATES.find((t) => t.id === id))
    .filter((t): t is TemplateItem => Boolean(t));
  const activePreview = previewTemplates[previewIdx] || BUILTIN_TEMPLATES[0];
  const featuredTemplates = BUILTIN_TEMPLATES.filter((t) => t.featured).slice(0, 6);

  const handleNewsletter = async (e: FormEvent) => {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!isValidEmail(email)) {
      setNewsletterState({ status: 'error', message: 'Enter a valid email address.' });
      return;
    }
    setNewsletterState({ status: 'loading', message: '' });
    try {
      const res = await api.submitEnquiry({ type: 'newsletter', email, subject: 'Newsletter subscription' });
      setNewsletterEmail('');
      setNewsletterState({ status: 'success', message: res.message });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Subscription could not be saved.';
      setNewsletterState({ status: 'error', message: msg });
    }
  };

  const handleUseTemplate = (tpl: TemplateItem) => {
    onOpenInEditor(templateToLandingPage(tpl));
  };

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-semibold text-blue-700 mb-4">
                AI landing page builder · Google Sheets backend
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-extrabold tracking-tight leading-[1.06] text-navy-900">
                {siteSettings.hero_headline}
              </h1>
              <p className="mt-5 text-lg text-slate-600 leading-relaxed max-w-[56ch]">
                {siteSettings.hero_subheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/generator')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white rounded-md brand-gradient brand-gradient-hover transition-transform hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <span>Generate Landing Page</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/templates')}
                  className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-navy-900 border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  Explore Templates
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/auth?mode=register')}
                  className="inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-slate-700 hover:text-navy-900 underline underline-offset-4 transition-colors whitespace-nowrap"
                >
                  Start Free
                </button>
              </div>

              <div className="mt-10 pt-6 border-t border-slate-200 grid grid-cols-3 gap-6 max-w-lg">
                <div>
                  <p className="font-display text-2xl font-bold text-navy-900 tabular-nums">16</p>
                  <p className="text-xs text-slate-600 mt-0.5">Unique templates</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-navy-900 tabular-nums">14</p>
                  <p className="text-xs text-slate-600 mt-0.5">Industry categories</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-navy-900 tabular-nums">HTML/JS</p>
                  <p className="text-xs text-slate-600 mt-0.5">Clean ZIP export</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[340px] lg:min-h-[460px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <SafeImage
                  src={MALE_MEDIA.heroFounder}
                  alt="Male startup founder building a landing page on his laptop in a bright navy and white studio"
                  eager
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/85 via-navy-950/40 to-transparent p-6">
                  <p className="text-sm font-medium text-white">
                    Brief to production HTML in one workspace
                  </p>
                  <p className="text-xs text-slate-200 mt-0.5">
                    Generate copy, edit visually, export source files, or publish via Google Sheets.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive AI Landing Page Builder Preview (Deep Navy Contrast Band) */}
      <section className="bg-navy-900 text-white py-20 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-blue-300 mb-2">Interactive builder preview</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Inspect real responsive layouts before you edit
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex p-1 rounded-md bg-navy-800 border border-navy-700" role="tablist" aria-label="Sample preview templates">
                {previewTemplates.map((tpl, idx) => (
                  <button
                    key={tpl.id}
                    type="button"
                    role="tab"
                    aria-selected={previewIdx === idx}
                    onClick={() => setPreviewIdx(idx)}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                      previewIdx === idx ? 'bg-white text-navy-900' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tpl.name}
                  </button>
                ))}
              </div>
              <div className="inline-flex p-1 rounded-md bg-navy-800 border border-navy-700">
                <button
                  type="button"
                  onClick={() => setPreviewMode('desktop')}
                  aria-label="Desktop preview width"
                  className={`p-1.5 rounded ${previewMode === 'desktop' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'}`}
                >
                  <Monitor className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('mobile')}
                  aria-label="Mobile preview width"
                  className={`p-1.5 rounded ${previewMode === 'mobile' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'}`}
                >
                  <Smartphone className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-navy-700 bg-navy-950 overflow-hidden">
            <div className="px-4 py-3 glass-navy border-b border-navy-800 flex items-center justify-between gap-4">
              <div className="text-xs text-slate-300 truncate">
                {activePreview.name} · {activePreview.category} · {activePreview.layoutVariant}
              </div>
              <button
                type="button"
                onClick={() => handleUseTemplate(activePreview)}
                className="text-xs font-semibold text-blue-300 hover:text-white whitespace-nowrap"
              >
                Customize in Live Editor
              </button>
            </div>
            <div className="p-4 sm:p-6 bg-slate-900/60 flex justify-center">
              <div
                className={`bg-white rounded-lg overflow-hidden border border-slate-700 transition-all duration-200 max-h-[520px] overflow-y-auto ${
                  previewMode === 'mobile' ? 'w-full max-w-[390px]' : 'w-full'
                }`}
              >
                <PageRenderer page={templateToLandingPage(activePreview)} compact={previewMode === 'desktop'} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Trusted By */}
      <section className="bg-slate-50 border-b border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-medium text-slate-500 mb-5">
            Trusted by independent creators, agencies, and operations teams
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-4 gap-x-6 items-center">
            {TRUSTED_BRANDS.map((name) => (
              <span key={name} className="font-display text-sm font-bold tracking-tight text-slate-600">
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Asymmetric Features Overview */}
      <section className="bg-white py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-blue-700 mb-2">Core capabilities</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900">
              Everything required to draft, refine, and ship landing pages
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <article className="md:col-span-7 p-8 rounded-xl border border-slate-200 bg-slate-50">
              <p className="text-xs font-mono tabular-nums text-blue-700 mb-3">01</p>
              <h3 className="font-display text-xl font-bold text-navy-900">
                Full-page AI generation with modular copy tools
              </h3>
              <p className="mt-3 text-slate-600 leading-relaxed max-w-xl">
                Describe your business, audience, objective, and design style once. Pageframe produces structured headlines, marketing copy, benefit blocks, workflow steps, male-portrait testimonial drafts, FAQ answers, and SEO metadata through a server-side Gemini integration.
              </p>
              <p className="mt-4 text-xs text-slate-500">
                Includes standalone generators for headlines, CTAs, layouts, SEO tags, and design recommendations.
              </p>
            </article>

            <article className="md:col-span-5 p-8 rounded-xl border border-slate-200 bg-white">
              <p className="text-xs font-mono tabular-nums text-blue-700 mb-3">02</p>
              <h3 className="font-display text-xl font-bold text-navy-900">
                Section-level regeneration
              </h3>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Keep the sections that land well and rewrite only what needs work. Regenerate a single hero, feature grid, testimonial strip, FAQ, or CTA with an optional note.
              </p>
            </article>

            <article className="md:col-span-4 p-8 rounded-xl border border-slate-200 bg-white">
              <p className="text-xs font-mono tabular-nums text-blue-700 mb-3">03</p>
              <h3 className="font-display text-xl font-bold text-navy-900">
                Visual live editor
              </h3>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Edit headings, paragraphs, images, hex colors, typography pairings, and CTA links with instant desktop, tablet, and mobile previews, undo/redo history, and autosave.
              </p>
            </article>

            <article className="md:col-span-4 p-8 rounded-xl border border-slate-200 bg-white">
              <p className="text-xs font-mono tabular-nums text-blue-700 mb-3">04</p>
              <h3 className="font-display text-xl font-bold text-navy-900">
                Clean HTML, CSS & JS export
              </h3>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Download standalone <span className="font-mono text-xs">index.html</span>, <span className="font-mono text-xs">styles.css</span>, and <span className="font-mono text-xs">script.js</span> files or a complete ZIP source bundle with zero vendor lock-in.
              </p>
            </article>

            <article className="md:col-span-4 p-8 rounded-xl border border-slate-200 bg-white">
              <p className="text-xs font-mono tabular-nums text-blue-700 mb-3">05</p>
              <h3 className="font-display text-xl font-bold text-navy-900">
                Google Sheets & Apps Script API
              </h3>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Deploy the bundled <span className="font-mono text-xs">Code.gs</span> to store users, projects, templates, enquiries, AI usage, and analytics across 10 auto-created sheets you control.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 5. How It Works */}
      <section className="bg-slate-50 border-y border-slate-200 py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-blue-700 mb-2">How it works</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 mb-8">
                Three steps from brief to live page
              </h2>
              <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                <div className="py-5">
                  <h3 className="font-display text-lg font-bold text-navy-900">01. Enter your business brief</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Choose one of 14 categories, outline your product and target audience, and pick a preferred color direction and call to action.
                  </p>
                </div>
                <div className="py-5">
                  <h3 className="font-display text-lg font-bold text-navy-900">02. Generate and customize visually</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Review the generated structure, regenerate any individual section, reorder blocks, swap colors or fonts, and check tablet and phone widths.
                  </p>
                </div>
                <div className="py-5">
                  <h3 className="font-display text-lg font-bold text-navy-900">03. Publish or download source code</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Save drafts and publish shareable URLs once your Google Sheets backend is configured, or download the HTML, CSS, and JS ZIP archive immediately.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] rounded-xl overflow-hidden border border-slate-200">
                <SafeImage
                  src={MALE_MEDIA.teamStudio}
                  alt="Two male co-founders reviewing a landing page draft together on a laptop in an architectural studio"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Popular Templates */}
      <section className="bg-white py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-semibold text-blue-700 mb-2">Template gallery</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900">
                Popular starting templates
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/templates')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-blue-700 transition-colors whitespace-nowrap"
            >
              <span>Browse all {BUILTIN_TEMPLATES.length} templates</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredTemplates.map((tpl) => (
              <article key={tpl.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
                <div className="h-52 overflow-hidden border-b border-slate-200 bg-slate-100 pointer-events-none select-none">
                  <div className="origin-top-left scale-[0.5] w-[200%] h-[200%]">
                    <PageRenderer page={templateToLandingPage(tpl)} compact />
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-slate-500">
                    {tpl.category.replace(' Landing Pages', '')} · {tpl.tier === 'premium' ? 'Premium' : 'Free'}
                  </p>
                  <h3 className="font-display text-lg font-bold text-navy-900 mt-1">{tpl.name}</h3>
                  <p className="text-sm text-slate-600 mt-1.5 flex-1 leading-relaxed">{tpl.description}</p>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => navigate(`/templates?preview=${encodeURIComponent(tpl.id)}`)}
                      className="text-xs font-semibold text-slate-700 hover:text-navy-900"
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUseTemplate(tpl)}
                      className="px-3.5 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors whitespace-nowrap"
                    >
                      Use Template
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Customer Testimonials (Strictly Male Portraits) */}
      <section className="bg-slate-50 border-y border-slate-200 py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-blue-700 mb-2">Customer stories</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900">
              How founders and agencies use Pageframe
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {HOME_TESTIMONIALS.map((item) => (
              <article key={item.name} className="p-7 rounded-xl border border-slate-200 bg-white flex flex-col justify-between gap-6">
                <div>
                  <p className="text-xs font-semibold text-blue-700 mb-3 tabular-nums">{item.metric}</p>
                  <p className="text-base text-slate-800 leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
                </div>
                <div className="flex items-center gap-3.5 pt-4 border-t border-slate-100">
                  <SafeImage
                    src={item.avatar}
                    alt={`Portrait of ${item.name}, ${item.role} at ${item.company}`}
                    className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                  <div>
                    <p className="text-sm font-semibold text-navy-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.role} · {item.company}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Pricing Plans */}
      <section className="bg-white py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-blue-700 mb-2">Pricing</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900">
                Clear plans with explicit monthly limits
              </h2>
            </div>
            <p className="text-xs text-slate-500 max-w-sm">
              {status?.paymentConfigured
                ? `External checkout configured (${status.paymentProvider}).`
                : 'Billing module is configurable; no charges are processed until a payment gateway is connected.'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {siteSettings.plans.map((plan) => {
              const highlighted = plan.id === 'pro';
              return (
                <article
                  key={plan.id}
                  className={`p-8 rounded-xl border flex flex-col ${
                    highlighted
                      ? 'border-blue-600 bg-navy-900 text-white'
                      : 'border-slate-200 bg-white text-slate-900'
                  }`}
                >
                  <p className={`text-xs ${highlighted ? 'text-blue-200' : 'text-slate-500'}`}>
                    {plan.audience}
                  </p>
                  <h3 className="font-display text-2xl font-bold mt-1">{plan.name}</h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="font-display text-4xl font-extrabold tabular-nums">
                      ${plan.monthlyPrice}
                    </span>
                    <span className={`text-xs ${highlighted ? 'text-slate-300' : 'text-slate-500'}`}>
                      / month
                    </span>
                  </div>
                  <p className={`mt-3 text-sm leading-relaxed ${highlighted ? 'text-slate-300' : 'text-slate-600'}`}>
                    {plan.description}
                  </p>

                  <dl className={`mt-6 pt-5 border-t space-y-3 text-sm flex-1 ${highlighted ? 'border-navy-700' : 'border-slate-200'}`}>
                    <div className="flex justify-between gap-4">
                      <dt className={highlighted ? 'text-slate-300' : 'text-slate-600'}>AI generations / mo</dt>
                      <dd className="font-semibold tabular-nums">{plan.aiLimit}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className={highlighted ? 'text-slate-300' : 'text-slate-600'}>Saved projects</dt>
                      <dd className="font-semibold tabular-nums">{plan.maxProjects}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className={highlighted ? 'text-slate-300' : 'text-slate-600'}>Templates</dt>
                      <dd className="font-semibold">{plan.premiumTemplates ? 'All + Premium' : 'Free starter'}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className={highlighted ? 'text-slate-300' : 'text-slate-600'}>SEO tools</dt>
                      <dd className="font-semibold">{plan.seoTools ? 'Included' : 'Basic meta'}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className={highlighted ? 'text-slate-300' : 'text-slate-600'}>Export</dt>
                      <dd className="font-semibold">{plan.advancedExport ? 'HTML/CSS/JS + ZIP' : 'HTML export'}</dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={() => navigate(plan.id === 'free' ? '/auth?mode=register' : `/pricing?plan=${encodeURIComponent(plan.id)}`)}
                    className={`mt-7 w-full py-2.5 px-4 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                      highlighted
                        ? 'brand-gradient brand-gradient-hover text-white'
                        : 'bg-navy-900 text-white hover:bg-navy-800'
                    }`}
                  >
                    {plan.id === 'free' ? 'Start Free' : `Select ${plan.name}`}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. FAQ */}
      <section className="bg-slate-50 border-t border-slate-200 py-20 lg:py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <p className="text-sm font-semibold text-blue-700 mb-2">FAQ</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 mb-8">
            Frequently asked questions
          </h2>
          <div className="border-t border-slate-200 divide-y divide-slate-200">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left font-display text-base font-semibold text-navy-900 hover:text-blue-700 transition-colors"
                  >
                    <span>{item.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 shrink-0 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 shrink-0 text-slate-500" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm text-slate-600 leading-relaxed">{item.answer}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Newsletter Subscription */}
      <section className="bg-navy-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Receive new templates and release notes
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Monthly product updates and fresh landing page layouts. Submissions are stored in your connected Google Sheets Enquiries tab.
            </p>
          </div>
          <form onSubmit={(e) => void handleNewsletter(e)} noValidate className="w-full max-w-md">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="home-newsletter" className="sr-only">Email address</label>
              <input
                id="home-newsletter"
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@company.com"
                required
                className="flex-1 px-4 py-2.5 text-sm rounded-md bg-navy-900 border border-navy-700 text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={newsletterState.status === 'loading'}
                className="px-5 py-2.5 text-sm font-semibold rounded-md brand-gradient brand-gradient-hover text-white disabled:opacity-60 whitespace-nowrap"
              >
                {newsletterState.status === 'loading' ? 'Subscribing…' : 'Subscribe'}
              </button>
            </div>
            {newsletterState.status === 'success' && (
              <p className="mt-2.5 flex items-center gap-1.5 text-xs text-emerald-300" role="status">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{newsletterState.message}</span>
              </p>
            )}
            {newsletterState.status === 'error' && (
              <p className="mt-2.5 flex items-start gap-1.5 text-xs text-amber-300" role="alert">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{newsletterState.message}</span>
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
