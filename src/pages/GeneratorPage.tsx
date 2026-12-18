import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Copy,
  Download,
  Loader2,
  RefreshCw,
  Save,
  Wand2,
} from 'lucide-react';
import {
  COLOR_SCHEMES,
  DESIGN_STYLES,
  MALE_AVATAR_LIST,
  PAGE_CATEGORIES,
  PAGE_OBJECTIVES,
} from '../config/constants.ts';
import { useAuth } from '../hooks/useAuth.tsx';
import { api, ApiError } from '../services/api.ts';
import type { AiToolKind, GeneratorInput, LandingPageData, PageSection } from '../types/index.ts';
import { generateExportHtml } from '../utils/exportPage.ts';
import { buildLandingPageFromAi } from '../utils/pageDefaults.ts';
import { createId, downloadTextFile } from '../utils/sanitize.ts';
import { PageRenderer } from '../components/PageRenderer.tsx';

interface GeneratorPageProps {
  navigate: (to: string) => void;
  onOpenInEditor: (page: LandingPageData) => void;
  onNotify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

const EXAMPLE_BRIEFS: Array<{ label: string; input: GeneratorInput }> = [
  {
    label: 'B2B SaaS',
    input: {
      businessName: 'MetricLedger',
      category: 'SaaS Landing Pages',
      productName: 'MetricLedger Close',
      targetAudience: 'Finance controllers and founders at 15–150 person software companies',
      description: 'Automates monthly revenue reconciliation between Stripe billing, bank statements, and general ledgers so teams close their books in two days instead of nine.',
      objective: 'Capture qualified leads & demo requests',
      colorScheme: 'Navy & Cobalt',
      designStyle: 'Modern SaaS',
      brandSlogan: 'Close the month without spreadsheet reconciliation.',
      contactDetails: 'sales@metricledger.example · Austin, TX',
      ctaText: 'Book a Live Demo',
    },
  },
  {
    label: 'Architecture Firm',
    input: {
      businessName: 'Monolith Works',
      category: 'Real Estate Landing Pages',
      productName: 'Cedar Ridge Townhomes',
      targetAudience: 'Design-conscious homebuyers seeking quiet, energy-efficient urban residences',
      description: 'Twelve architectural timber-and-stone townhomes with private rooftop gardens, geothermal heating, triple-pane acoustic windows, and private two-car garages.',
      objective: 'Book consultation calls',
      colorScheme: 'Editorial Charcoal',
      designStyle: 'Minimal Editorial',
      brandSlogan: 'Quiet urban architecture built for longevity.',
      contactDetails: 'gallery@monolithworks.example · +1 (555) 480-1920',
      ctaText: 'Schedule Private Tour',
    },
  },
  {
    label: 'Mobile App',
    input: {
      businessName: 'RoutePulse',
      category: 'App Landing Pages',
      productName: 'RoutePulse Dispatch',
      targetAudience: 'Independent courier owners and regional HVAC service fleets',
      description: 'Plans fuel-efficient daily driver routes, texts customers accurate 15-minute arrival windows, and captures signed photo proof of service directly from a phone.',
      objective: 'Drive free trial sign-ups',
      colorScheme: 'Slate & Emerald',
      designStyle: 'Technical Precision',
      brandSlogan: 'Every stop on schedule, every job documented.',
      contactDetails: 'hello@routepulse.example',
      ctaText: 'Start Free Trial',
    },
  },
];

const INITIAL_INPUT: GeneratorInput = {
  businessName: '',
  category: 'SaaS Landing Pages',
  productName: '',
  targetAudience: '',
  description: '',
  objective: PAGE_OBJECTIVES[0],
  colorScheme: COLOR_SCHEMES[0],
  designStyle: DESIGN_STYLES[0],
  brandSlogan: '',
  contactDetails: '',
  ctaText: 'Get Started',
};

const AI_TOOLS: Array<{ id: AiToolKind; label: string; description: string }> = [
  { id: 'headlines', label: 'Headlines & Slogans', description: 'Generate 5 conversion-focused headline and slogan pairs.' },
  { id: 'ctas', label: 'CTA Generator', description: 'Generate 6 primary and secondary button labels with placement notes.' },
  { id: 'layout', label: 'Page Layout', description: 'Get an ordered section blueprint and recommended layout variant.' },
  { id: 'seo', label: 'SEO Content', description: 'Draft meta title, description, keywords, Open Graph tags, and checklist.' },
  { id: 'design', label: 'Design Advice', description: 'Receive palette, font pairing, contrast, and male-only imagery guidance.' },
];

export function GeneratorPage({ navigate, onOpenInEditor, onNotify }: GeneratorPageProps) {
  const { user, status } = useAuth();
  const [input, setInput] = useState<GeneratorInput>(INITIAL_INPUT);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [generatedPage, setGeneratedPage] = useState<LandingPageData | null>(null);
  const [regenTarget, setRegenTarget] = useState<string | null>(null);
  const [regenNote, setRegenNote] = useState('');
  const [saving, setSaving] = useState(false);

  const [activeTool, setActiveTool] = useState<AiToolKind>('headlines');
  const [toolLoading, setToolLoading] = useState(false);
  const [toolError, setToolError] = useState('');
  const [toolResults, setToolResults] = useState<Partial<Record<AiToolKind, Record<string, unknown>>>>({});

  const updateField = <K extends keyof GeneratorInput>(key: K, value: GeneratorInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!input.businessName.trim() || !input.description.trim()) {
      setError('Please enter both your business name and a description of your offer.');
      return;
    }
    setGenerating(true);
    try {
      const res = await api.generatePage(input);
      const page = buildLandingPageFromAi(res.generated, input);
      setGeneratedPage(page);
      onNotify(
        'success',
        res.usageTracked && res.quota
          ? `Landing page generated (${res.quota.used}/${res.quota.limit} monthly AI generations used).`
          : 'Landing page generated with AI. Review below or open in the Live Editor.'
      );
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not generate landing page.';
      setError(msg);
      if (err instanceof ApiError && err.code === 'AUTH_REQUIRED') {
        onNotify('info', 'Sign in to generate pages and track your Google Sheets plan quota.');
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleRegenerateSection = async (sectionType: string) => {
    if (!generatedPage) return;
    setRegenTarget(sectionType);
    try {
      const hero = generatedPage.sections.find((s) => s.type === 'hero');
      const existing = generatedPage.sections.find((s) => s.type === sectionType);
      const res = await api.regenerateSection({
        sectionType,
        pageTitle: generatedPage.title,
        category: generatedPage.category,
        brandName: hero?.brandName || input.businessName || generatedPage.title,
        currentHeading: existing?.heading,
        currentSubheading: existing?.subheading,
        instruction: regenNote.trim() || undefined,
      });
      const data = res.section;
      if (sectionType === 'seo') {
        setGeneratedPage((prev) =>
          prev
            ? {
                ...prev,
                seo: {
                  title: String(data.title || prev.seo.title),
                  description: String(data.description || prev.seo.description),
                  keywords: String(data.keywords || prev.seo.keywords),
                  ogTitle: String(data.ogTitle || data.title || prev.seo.ogTitle),
                  ogDescription: String(data.ogDescription || data.description || prev.seo.ogDescription),
                },
              }
            : prev
        );
      } else {
        setGeneratedPage((prev) => {
          if (!prev) return prev;
          const nextSections = prev.sections.map((sec): PageSection => {
            if (sec.type !== sectionType) return sec;
            const updated: PageSection = { ...sec };
            if (data.kicker !== undefined) updated.kicker = String(data.kicker);
            if (data.heading !== undefined) updated.heading = String(data.heading);
            if (data.subheading !== undefined) updated.subheading = String(data.subheading);
            if (data.primaryCtaText !== undefined) updated.primaryCtaText = String(data.primaryCtaText);
            if (data.secondaryCtaText !== undefined) updated.secondaryCtaText = String(data.secondaryCtaText);
            if (Array.isArray(data.features)) {
              updated.features = (data.features as Array<{ meta?: string; title: string; description: string }>).map((f, i) => ({
                id: createId('ft'),
                meta: f.meta || String(i + 1).padStart(2, '0'),
                title: f.title,
                description: f.description,
              }));
            }
            if (Array.isArray(data.steps)) {
              updated.steps = (data.steps as Array<{ number?: string; title: string; description: string }>).map((s, i) => ({
                id: createId('st'),
                number: s.number || String(i + 1).padStart(2, '0'),
                title: s.title,
                description: s.description,
              }));
            }
            if (Array.isArray(data.stats)) {
              updated.stats = (data.stats as Array<{ value: string; label: string; context: string }>).map((s) => ({
                id: createId('ms'),
                ...s,
              }));
            }
            if (Array.isArray(data.testimonials)) {
              updated.testimonials = (data.testimonials as Array<{ quote: string; author: string; role: string; company: string }>).map((t, i) => ({
                id: createId('tm'),
                ...t,
                avatarUrl: MALE_AVATAR_LIST[i % MALE_AVATAR_LIST.length],
              }));
            }
            if (Array.isArray(data.faqs)) {
              updated.faqs = (data.faqs as Array<{ question: string; answer: string }>).map((fq) => ({
                id: createId('fq'),
                ...fq,
              }));
            }
            return updated;
          });
          return { ...prev, sections: nextSections };
        });
      }
      setRegenNote('');
      onNotify('success', `Regenerated the ${sectionType} section.`);
    } catch (err) {
      onNotify('error', err instanceof ApiError ? err.message : 'Section regeneration failed.');
    } finally {
      setRegenTarget(null);
    }
  };

  const handleSaveToDashboard = async () => {
    if (!generatedPage) return;
    if (!status?.sheetsConfigured) {
      onNotify('info', 'Connect Google Sheets in Setup to save projects remotely. You can still open in the Editor and export HTML.');
      return;
    }
    if (!user) {
      navigate('/auth');
      return;
    }
    setSaving(true);
    try {
      const saved = await api.createPage(generatedPage);
      setGeneratedPage(saved);
      onNotify('success', 'Saved draft to your Google Sheets dashboard.');
    } catch (err) {
      onNotify('error', err instanceof ApiError ? err.message : 'Could not save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleRunTool = async () => {
    setToolError('');
    if (!input.businessName.trim() || !input.description.trim()) {
      setToolError('Fill in at least the business name and description in the brief above.');
      return;
    }
    setToolLoading(true);
    try {
      const res = await api.runAiTool({
        tool: activeTool,
        businessName: input.businessName,
        category: input.category,
        description: input.description,
        targetAudience: input.targetAudience,
        objective: input.objective,
      });
      setToolResults((prev) => ({ ...prev, [activeTool]: res.result }));
    } catch (err) {
      setToolError(err instanceof ApiError ? err.message : 'AI tool request failed.');
    } finally {
      setToolLoading(false);
    }
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify('success', `${label} copied to clipboard.`);
    } catch {
      onNotify('error', 'Clipboard copy was blocked by your browser.');
    }
  };

  const currentToolResult = toolResults[activeTool];

  return (
    <div className="bg-slate-50 min-h-screen py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-700 mb-2">AI landing page generator</p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900">
              Generate a complete landing page from your brief
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Powered by server-side Gemini generation. Every section, testimonial draft, and SEO meta block can be regenerated individually or refined in the Live Editor.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">Load example:</span>
            {EXAMPLE_BRIEFS.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => setInput(ex.input)}
                className="px-3 py-1.5 text-xs font-medium rounded-md bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 whitespace-nowrap"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Brief Form */}
          <form
            onSubmit={(e) => void handleGenerate(e)}
            noValidate
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-navy-900">Project brief</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="gen-business" className="block text-xs font-semibold text-slate-700 mb-1">
                  Business name *
                </label>
                <input
                  id="gen-business"
                  type="text"
                  required
                  value={input.businessName}
                  onChange={(e) => updateField('businessName', e.target.value)}
                  placeholder="e.g. MetricLedger"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="gen-product" className="block text-xs font-semibold text-slate-700 mb-1">
                  Product or service name
                </label>
                <input
                  id="gen-product"
                  type="text"
                  value={input.productName}
                  onChange={(e) => updateField('productName', e.target.value)}
                  placeholder="e.g. Monthly Close Suite"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="gen-category" className="block text-xs font-semibold text-slate-700 mb-1">
                Business category
              </label>
              <select
                id="gen-category"
                value={input.category}
                onChange={(e) => updateField('category', e.target.value as GeneratorInput['category'])}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:border-blue-600 focus:outline-none"
              >
                {PAGE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="gen-audience" className="block text-xs font-semibold text-slate-700 mb-1">
                Target audience
              </label>
              <input
                id="gen-audience"
                type="text"
                value={input.targetAudience}
                onChange={(e) => updateField('targetAudience', e.target.value)}
                placeholder="Who is this landing page written for?"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="gen-description" className="block text-xs font-semibold text-slate-700 mb-1">
                Business description *
              </label>
              <textarea
                id="gen-description"
                rows={4}
                required
                value={input.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Describe what you offer, the core problem you solve, and any concrete differentiators…"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="gen-objective" className="block text-xs font-semibold text-slate-700 mb-1">
                Landing page objective
              </label>
              <select
                id="gen-objective"
                value={input.objective}
                onChange={(e) => updateField('objective', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:border-blue-600 focus:outline-none"
              >
                {PAGE_OBJECTIVES.map((obj) => (
                  <option key={obj} value={obj}>{obj}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="gen-colors" className="block text-xs font-semibold text-slate-700 mb-1">
                  Preferred color scheme
                </label>
                <select
                  id="gen-colors"
                  value={input.colorScheme}
                  onChange={(e) => updateField('colorScheme', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:border-blue-600 focus:outline-none"
                >
                  {COLOR_SCHEMES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="gen-style" className="block text-xs font-semibold text-slate-700 mb-1">
                  Preferred design style
                </label>
                <select
                  id="gen-style"
                  value={input.designStyle}
                  onChange={(e) => updateField('designStyle', e.target.value as GeneratorInput['designStyle'])}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:border-blue-600 focus:outline-none"
                >
                  {DESIGN_STYLES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="gen-slogan" className="block text-xs font-semibold text-slate-700 mb-1">
                Brand slogan (optional)
              </label>
              <input
                id="gen-slogan"
                type="text"
                value={input.brandSlogan}
                onChange={(e) => updateField('brandSlogan', e.target.value)}
                placeholder="Short positioning line"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="gen-contact" className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact details
                </label>
                <input
                  id="gen-contact"
                  type="text"
                  value={input.contactDetails}
                  onChange={(e) => updateField('contactDetails', e.target.value)}
                  placeholder="hello@brand.com · City"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="gen-cta" className="block text-xs font-semibold text-slate-700 mb-1">
                  Primary CTA text
                </label>
                <input
                  id="gen-cta"
                  type="text"
                  value={input.ctaText}
                  onChange={(e) => updateField('ctaText', e.target.value)}
                  placeholder="Book a Demo"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2 p-3 rounded-md border border-red-200 bg-red-50 text-red-900 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
                <div>
                  <p>{error}</p>
                  {status?.sheetsConfigured && !user && error.toLowerCase().includes('sign in') && (
                    <button
                      type="button"
                      onClick={() => navigate('/auth')}
                      className="mt-1.5 font-semibold underline"
                    >
                      Go to Sign In
                    </button>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={generating}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white rounded-md brand-gradient brand-gradient-hover disabled:opacity-60"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating landing page…</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>Generate Landing Page</span>
                </>
              )}
            </button>

            <p className="text-xs text-slate-500">
              {status?.sheetsConfigured
                ? user
                  ? 'Generations are logged to your Google Sheets AIUsage ledger.'
                  : 'Google Sheets backend is connected. Sign in so generation quota can be tracked.'
                : 'Generating via server-side Gemini API. Connect Google Sheets in Setup to save projects and log usage.'}
            </p>
          </form>

          {/* Generated Preview & Section Regeneration */}
          <div className="lg:col-span-7 space-y-5">
            {!generatedPage && !generating && (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center min-h-[520px] flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-navy-900 mb-4">
                  <Wand2 className="w-5 h-5" />
                </div>
                <h2 className="font-display text-xl font-bold text-navy-900">Your generated page appears here</h2>
                <p className="mt-2 text-sm text-slate-600 max-w-md leading-relaxed">
                  Complete the brief on the left — or load one of the three example briefs above — then click Generate Landing Page to create tailored copy, SEO metadata, and a responsive layout.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs text-slate-500">
                  <span>Hero & CTAs</span>
                  <span>·</span>
                  <span>Benefits & Features</span>
                  <span>·</span>
                  <span>Process Steps</span>
                  <span>·</span>
                  <span>Male Testimonials</span>
                  <span>·</span>
                  <span>FAQ & SEO</span>
                </div>
              </div>
            )}

            {generating && (
              <div className="bg-white border border-slate-200 rounded-xl p-10 min-h-[520px] flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
                <div className="text-center">
                  <p className="font-display text-lg font-bold text-navy-900">Drafting your landing page</p>
                  <p className="text-sm text-slate-600 mt-1">
                    Generating headlines, value sections, workflow steps, FAQ entries, and SEO metadata…
                  </p>
                </div>
              </div>
            )}

            {generatedPage && !generating && (
              <>
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-base font-bold text-navy-900">{generatedPage.title}</p>
                      <p className="text-xs text-slate-500">
                        Layout: {generatedPage.layoutVariant} · SEO: {generatedPage.seo.title}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSaveToDashboard()}
                        disabled={saving}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border border-slate-300 text-slate-800 hover:bg-slate-50 whitespace-nowrap disabled:opacity-60"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{saving ? 'Saving…' : 'Save Draft'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile(
                            `${generatedPage.slug || 'landing-page'}.html`,
                            generateExportHtml(generatedPage, { inlineAssets: true }),
                            'text/html;charset=utf-8'
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border border-slate-300 text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export HTML</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenInEditor(generatedPage)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 whitespace-nowrap"
                      >
                        <span>Open in Live Editor</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Regenerate individual sections */}
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">Regenerate section:</span>
                      <input
                        type="text"
                        value={regenNote}
                        onChange={(e) => setRegenNote(e.target.value)}
                        placeholder="Optional instruction (e.g. shorter, more technical, emphasize speed)"
                        className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {['hero', 'features', 'howItWorks', 'stats', 'testimonials', 'faq', 'cta', 'seo'].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          disabled={regenTarget !== null}
                          onClick={() => void handleRegenerateSection(sec)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-50 capitalize"
                        >
                          <RefreshCw className={`w-3 h-3 ${regenTarget === sec ? 'animate-spin' : ''}`} />
                          <span>{sec === 'howItWorks' ? 'How It Works' : sec === 'seo' ? 'SEO Meta' : sec === 'cta' ? 'CTA' : sec}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* SEO Preview Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <p className="text-xs font-semibold text-slate-500 mb-1">Generated search snippet preview</p>
                  <p className="text-base font-medium text-blue-800">{generatedPage.seo.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{generatedPage.seo.description}</p>
                  {generatedPage.seo.keywords && (
                    <p className="text-xs text-slate-400 mt-1.5">Keywords: {generatedPage.seo.keywords}</p>
                  )}
                </div>

                {/* Full Live Canvas */}
                <div className="rounded-xl border border-slate-200 bg-white overflow-hidden max-h-[780px] overflow-y-auto">
                  <PageRenderer page={generatedPage} />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Modular AI Strategy & Copy Tools */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-navy-900">Modular AI copy and strategy tools</h2>
              <p className="text-sm text-slate-600 mt-1">
                Run targeted assistants using the business brief above to compare headlines, CTAs, layouts, SEO tags, and design recommendations.
              </p>
            </div>
            <button
              type="button"
              disabled={toolLoading}
              onClick={() => void handleRunTool()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 disabled:opacity-60 whitespace-nowrap"
            >
              {toolLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
              <span>Run {AI_TOOLS.find((t) => t.id === activeTool)?.label}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg mb-6">
            {AI_TOOLS.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  setActiveTool(tool.id);
                  setToolError('');
                }}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeTool === tool.id ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {tool.label}
              </button>
            ))}
          </div>

          {toolError && (
            <p role="alert" className="mb-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md p-3">
              {toolError}
            </p>
          )}

          {!currentToolResult ? (
            <p className="text-sm text-slate-500 py-6">
              {AI_TOOLS.find((t) => t.id === activeTool)?.description} Click the Run button to request live AI output.
            </p>
          ) : (
            <div className="space-y-3">
              {activeTool === 'headlines' && Array.isArray(currentToolResult.options) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(currentToolResult.options as Array<{ headline: string; slogan: string; angle: string }>).map((opt, idx) => (
                    <div key={idx} className="p-4 rounded-lg border border-slate-200 flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-xs text-blue-700 font-medium">{opt.angle}</p>
                        <p className="font-display text-base font-bold text-navy-900 mt-1">{opt.headline}</p>
                        <p className="text-sm text-slate-600 mt-1">{opt.slogan}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void copyText(`${opt.headline}\n${opt.slogan}`, 'Headline pair')}
                        className="self-start inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-navy-900"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {activeTool === 'ctas' && Array.isArray(currentToolResult.options) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(currentToolResult.options as Array<{ primary: string; secondary: string; placement: string }>).map((opt, idx) => (
                    <div key={idx} className="p-4 rounded-lg border border-slate-200 space-y-2">
                      <p className="text-xs text-slate-500">{opt.placement}</p>
                      <p className="text-sm font-semibold text-navy-900">Primary: {opt.primary}</p>
                      <p className="text-xs text-slate-600">Secondary: {opt.secondary}</p>
                      <button
                        type="button"
                        onClick={() => updateField('ctaText', opt.primary)}
                        className="text-xs font-semibold text-blue-700 hover:underline"
                      >
                        Use in brief
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {activeTool === 'layout' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-xs text-blue-700 font-semibold">
                      Recommended layout: {String(currentToolResult.recommendedLayout || '')}
                    </p>
                    <p className="text-sm text-slate-700 mt-1">{String(currentToolResult.summary || '')}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {((currentToolResult.sections as Array<{ order: string; name: string; purpose: string }>) || []).map((s, idx) => (
                      <div key={idx} className="p-4 rounded-lg border border-slate-200">
                        <p className="text-xs font-mono text-slate-500">{s.order}</p>
                        <p className="font-display text-sm font-bold text-navy-900 mt-0.5">{s.name}</p>
                        <p className="text-xs text-slate-600 mt-1">{s.purpose}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTool === 'seo' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <dl className="space-y-3 text-sm">
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Meta title</dt>
                      <dd className="text-navy-900 font-medium">{String(currentToolResult.title || '')}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Meta description</dt>
                      <dd className="text-slate-700">{String(currentToolResult.description || '')}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Keywords</dt>
                      <dd className="text-slate-700">{String(currentToolResult.keywords || '')}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Open Graph title</dt>
                      <dd className="text-slate-700">{String(currentToolResult.ogTitle || '')}</dd>
                    </div>
                  </dl>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-2">On-page SEO checklist</p>
                    <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                      {((currentToolResult.checklist as string[]) || []).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTool === 'design' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <dl className="space-y-3 text-sm">
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Recommended theme preset</dt>
                      <dd className="font-semibold text-navy-900">{String(currentToolResult.themePreset || '')}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Typography</dt>
                      <dd className="text-slate-700">{String(currentToolResult.typographyNote || '')}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Contrast</dt>
                      <dd className="text-slate-700">{String(currentToolResult.contrastNote || '')}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Imagery</dt>
                      <dd className="text-slate-700">{String(currentToolResult.imageryNote || '')}</dd>
                    </div>
                  </dl>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-2">Layout polish recommendations</p>
                    <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                      {((currentToolResult.tips as string[]) || []).map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
