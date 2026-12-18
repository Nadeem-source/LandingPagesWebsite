import { useEffect, useMemo, useState } from 'react';
import { Eye, Monitor, Search, Smartphone, Tablet, X } from 'lucide-react';
import { PAGE_CATEGORIES } from '../config/constants.ts';
import { BUILTIN_TEMPLATES, templateToLandingPage } from '../data/templates.ts';
import { api } from '../services/api.ts';
import type { LandingPageData, TemplateItem } from '../types/index.ts';
import { PageRenderer } from '../components/PageRenderer.tsx';

interface TemplatesPageProps {
  searchQuery: string;
  onOpenInEditor: (page: LandingPageData) => void;
}

type CollectionFilter = 'all' | 'featured' | 'recent' | 'free' | 'premium';

export function TemplatesPage({ searchQuery, onOpenInEditor }: TemplatesPageProps) {
  const [customTemplates, setCustomTemplates] = useState<TemplateItem[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [collection, setCollection] = useState<CollectionFilter>('all');
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  useEffect(() => {
    let active = true;
    api.listTemplates()
      .then((rows) => {
        if (active && Array.isArray(rows)) setCustomTemplates(rows);
      })
      .catch(() => {
        // Keep built-in templates when Sheets backend is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const allTemplates = useMemo(() => [...customTemplates, ...BUILTIN_TEMPLATES], [customTemplates]);

  useEffect(() => {
    const params = new URLSearchParams(searchQuery);
    const previewId = params.get('preview');
    if (previewId) {
      const found = allTemplates.find((t) => t.id === previewId);
      if (found) setPreviewTemplate(found);
    }
  }, [searchQuery, allTemplates]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allTemplates.filter((tpl) => {
      if (category !== 'all' && tpl.category !== category) return false;
      if (collection === 'featured' && !tpl.featured) return false;
      if (collection === 'recent' && !tpl.isRecent) return false;
      if (collection === 'free' && tpl.tier !== 'free') return false;
      if (collection === 'premium' && tpl.tier !== 'premium') return false;
      if (
        q &&
        !tpl.name.toLowerCase().includes(q) &&
        !tpl.category.toLowerCase().includes(q) &&
        !tpl.description.toLowerCase().includes(q) &&
        !tpl.layoutVariant.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allTemplates, category, collection, query]);

  const filterTabs: Array<{ id: CollectionFilter; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'featured', label: 'Featured' },
    { id: 'recent', label: 'Recently Added' },
    { id: 'free', label: 'Free' },
    { id: 'premium', label: 'Premium' },
  ];

  return (
    <div className="bg-slate-50 min-h-[80vh] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mb-10">
          <p className="text-sm font-semibold text-blue-700 mb-2">Template library</p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-navy-900">
            Start from a responsive layout built for your industry
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Every template features its own layout architecture, typography pairing, and color palette. Preview across screen sizes and open directly in the Live Editor.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-8 space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search templates by name, industry, or layout…"
                aria-label="Search templates"
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="sm:w-72">
              <label htmlFor="tpl-category-filter" className="sr-only">Filter by category</label>
              <select
                id="tpl-category-filter"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="all">All categories ({PAGE_CATEGORIES.length})</option>
                {PAGE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCollection(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    collection === tab.id ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              Showing {filtered.length} of {allTemplates.length} templates
            </p>
          </div>
        </div>

        {/* Gallery Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <p className="font-display text-lg font-bold text-navy-900">No templates match those filters</p>
            <p className="text-sm text-slate-600 mt-1">Clear your search query or choose another category.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
                setCollection('all');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((tpl) => (
              <article key={tpl.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewTemplate(tpl);
                    setViewport('desktop');
                  }}
                  aria-label={`Preview ${tpl.name}`}
                  className="group relative h-56 overflow-hidden border-b border-slate-200 bg-slate-100 text-left"
                >
                  <div className="origin-top-left scale-[0.5] w-[200%] h-[200%] pointer-events-none select-none">
                    <PageRenderer page={templateToLandingPage(tpl)} compact />
                  </div>
                  <div className="absolute inset-0 bg-navy-950/0 group-hover:bg-navy-950/40 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md bg-white text-navy-900">
                      <Eye className="w-3.5 h-3.5" />
                      <span>Full Preview</span>
                    </span>
                  </div>
                </button>

                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-slate-500">
                    {tpl.category.replace(' Landing Pages', '')} · {tpl.tier === 'premium' ? 'Premium' : 'Free'}
                    {tpl.featured ? ' · Featured' : ''}
                    {tpl.source === 'sheets' ? ' · Custom' : ''}
                  </p>
                  <h2 className="font-display text-lg font-bold text-navy-900 mt-1">{tpl.name}</h2>
                  <p className="text-sm text-slate-600 mt-1.5 flex-1 leading-relaxed">{tpl.description}</p>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs font-mono text-slate-500">{tpl.layoutVariant}</span>
                    <button
                      type="button"
                      onClick={() => onOpenInEditor(templateToLandingPage(tpl))}
                      className="px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors whitespace-nowrap"
                    >
                      Use Template
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Full Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 bg-navy-950/80 flex flex-col" role="dialog" aria-modal="true" aria-label={`Preview ${previewTemplate.name}`}>
          <div className="h-16 bg-navy-900 text-white border-b border-navy-800 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold truncate">{previewTemplate.name}</p>
              <p className="text-xs text-slate-400 truncate">
                {previewTemplate.category} · {previewTemplate.tier === 'premium' ? 'Premium' : 'Free'}
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-1 p-1 rounded-md bg-navy-800 border border-navy-700">
              <button type="button" onClick={() => setViewport('desktop')} aria-label="Desktop view" className={`p-1.5 rounded ${viewport === 'desktop' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}>
                <Monitor className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => setViewport('tablet')} aria-label="Tablet view" className={`p-1.5 rounded ${viewport === 'tablet' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}>
                <Tablet className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => setViewport('mobile')} aria-label="Mobile view" className={`p-1.5 rounded ${viewport === 'mobile' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}>
                <Smartphone className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const page = templateToLandingPage(previewTemplate);
                  setPreviewTemplate(null);
                  onOpenInEditor(page);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-md brand-gradient text-white whitespace-nowrap"
              >
                Use Template
              </button>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                aria-label="Close preview"
                className="p-2 rounded-md text-slate-300 hover:text-white hover:bg-navy-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center">
            <div
              className={`bg-white rounded-lg overflow-hidden shadow-2xl h-fit transition-all ${
                viewport === 'mobile' ? 'w-[390px] max-w-full' : viewport === 'tablet' ? 'w-[768px] max-w-full' : 'w-full max-w-6xl'
              }`}
            >
              <PageRenderer page={templateToLandingPage(previewTemplate)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
