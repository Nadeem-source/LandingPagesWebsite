import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileArchive,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  Monitor,
  Palette,
  Plus,
  Redo2,
  RefreshCw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import {
  LOCAL_DRAFT_KEY,
  MALE_AVATAR_LIST,
  MALE_IMAGE_GALLERY,
  SCENE_ARTWORK_OPTIONS,
} from '../config/constants.ts';
import { useAuth } from '../hooks/useAuth.tsx';
import { useUndoRedo } from '../hooks/useUndoRedo.ts';
import { api, ApiError } from '../services/api.ts';
import { FONT_PAIRINGS, THEME_PRESETS } from '../styles/tokens.ts';
import type {
  FontPairingId,
  LandingPageData,
  LayoutVariant,
  PageSection,
  SceneArtworkId,
  SectionType,
} from '../types/index.ts';
import {
  generateExportCss,
  generateExportHtml,
  generateExportJs,
  generatePlainTextCopy,
} from '../utils/exportPage.ts';
import { createDefaultSection } from '../utils/pageDefaults.ts';
import { createId, downloadBlob, downloadTextFile, safeImageUrl, safeUrl, slugify } from '../utils/sanitize.ts';
import { createZipBlob } from '../utils/zip.ts';
import { PageRenderer } from '../components/PageRenderer.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { SceneArtwork } from '../components/SceneArtwork.tsx';

interface EditorPageProps {
  initialPage: LandingPageData;
  onPageChange: (page: LandingPageData) => void;
  navigate: (to: string) => void;
  onNotify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

const ADDABLE_SECTIONS: Array<{ type: SectionType; label: string }> = [
  { type: 'hero', label: 'Hero Banner' },
  { type: 'logos', label: 'Trusted By Logos' },
  { type: 'features', label: 'Features / Benefits' },
  { type: 'howItWorks', label: 'How It Works' },
  { type: 'stats', label: 'Metrics Strip' },
  { type: 'testimonials', label: 'Testimonials' },
  { type: 'pricing', label: 'Pricing Tiers' },
  { type: 'faq', label: 'FAQ Accordion' },
  { type: 'cta', label: 'Call to Action' },
  { type: 'contact', label: 'Contact Form' },
  { type: 'footer', label: 'Footer' },
];

const LAYOUT_VARIANTS: Array<{ id: LayoutVariant; label: string }> = [
  { id: 'split-right', label: 'Split Right Media' },
  { id: 'split-left', label: 'Split Left Media' },
  { id: 'centered-dark', label: 'Centered Dark Hero' },
  { id: 'editorial-minimal', label: 'Editorial Centered' },
  { id: 'asymmetric-bento', label: 'Asymmetric Bento' },
  { id: 'bold-navy', label: 'Bold Navy Split' },
];

export function EditorPage({ initialPage, onPageChange, navigate, onNotify }: EditorPageProps) {
  const { user, status } = useAuth();
  const { state: page, set: setPage, undo, redo, canUndo, canRedo } = useUndoRedo<LandingPageData>(initialPage);
  const [selectedId, setSelectedId] = useState<string | null>(initialPage.sections[0]?.id || null);
  const [leftTab, setLeftTab] = useState<'sections' | 'theme'>('sections');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [saveLabel, setSaveLabel] = useState<string>(initialPage.id ? 'Saved' : 'Local draft');
  const [saving, setSaving] = useState(false);

  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [exportTab, setExportTab] = useState<'html' | 'css' | 'js' | 'text'>('html');
  const [showPublish, setShowPublish] = useState(false);
  const [publishSlug, setPublishSlug] = useState(initialPage.slug || slugify(initialPage.title));
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState('');

  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [regenLoading, setRegenLoading] = useState(false);
  const [regenNote, setRegenNote] = useState('');

  const autosaveTimerRef = useRef<number | null>(null);
  const isFirstRenderRef = useRef(true);

  // Keyboard undo/redo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);

  // Honest debounced autosave
  useEffect(() => {
    onPageChange(page);
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    setSaveLabel(page.id && user && status?.sheetsConfigured ? 'Saving…' : 'Unsaved local edits');

    autosaveTimerRef.current = window.setTimeout(() => {
      try {
        localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(page));
      } catch {
        // Ignore storage quota errors
      }
      if (page.id && user && status?.sheetsConfigured) {
        api.updatePage(page.id, {
          title: page.title,
          slug: page.slug,
          category: page.category,
          layoutVariant: page.layoutVariant,
          theme: page.theme,
          seo: page.seo,
          sections: page.sections,
        })
          .then(() => setSaveLabel('Saved to Sheets'))
          .catch(() => setSaveLabel('Autosave failed — click Save'));
      } else {
        setSaveLabel('Local draft saved');
      }
    }, 950);

    return () => {
      if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    };
  }, [page, onPageChange, user, status?.sheetsConfigured]);

  const selectedSection = useMemo(
    () => page.sections.find((s) => s.id === selectedId) || null,
    [page.sections, selectedId]
  );

  const updateSection = (id: string, updater: (sec: PageSection) => PageSection) => {
    setPage((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? updater(s) : s)),
    }));
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    setPage((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.sections.length) return prev;
      const copy = [...prev.sections];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return { ...prev, sections: copy };
    });
  };

  const addSection = (type: SectionType) => {
    const created = createDefaultSection(type);
    setPage((prev) => ({ ...prev, sections: [...prev.sections, created] }));
    setSelectedId(created.id);
    setShowAddMenu(false);
  };

  const duplicateSection = (section: PageSection) => {
    const clone = JSON.parse(JSON.stringify(section)) as PageSection;
    clone.id = createId('sec');
    clone.label = `${section.label} copy`;
    setPage((prev) => {
      const idx = prev.sections.findIndex((s) => s.id === section.id);
      const copy = [...prev.sections];
      copy.splice(idx + 1, 0, clone);
      return { ...prev, sections: copy };
    });
    setSelectedId(clone.id);
  };

  const deleteSection = (id: string) => {
    setPage((prev) => {
      if (prev.sections.length <= 1) return prev;
      return { ...prev, sections: prev.sections.filter((s) => s.id !== id) };
    });
    if (selectedId === id) {
      setSelectedId(page.sections.find((s) => s.id !== id)?.id || null);
    }
  };

  const handleSaveCloud = async () => {
    if (!status?.sheetsConfigured) {
      try {
        localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(page));
      } catch {
        // ignore
      }
      onNotify('info', 'Saved locally in this browser. Connect Google Sheets in Setup to persist drafts to your account.');
      return;
    }
    if (!user) {
      onNotify('info', 'Sign in to save drafts to Google Sheets.');
      navigate('/auth');
      return;
    }
    setSaving(true);
    try {
      const saved = page.id
        ? await api.updatePage(page.id, page)
        : await api.createPage(page);
      setPage((prev) => ({ ...prev, id: saved.id, slug: saved.slug, updatedAt: saved.updatedAt }));
      setPublishSlug(saved.slug);
      setSaveLabel('Saved to Sheets');
      onNotify('success', 'Saved to Google Sheets.');
    } catch (err) {
      onNotify('error', err instanceof ApiError ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handlePublishAction = async (action: 'publish' | 'unpublish') => {
    setPublishError('');
    if (!status?.sheetsConfigured || !user) {
      setPublishError('Publishing requires a connected Google Sheets backend and a signed-in account.');
      return;
    }
    setPublishing(true);
    try {
      let pageId = page.id;
      if (!pageId) {
        const created = await api.createPage({ ...page, slug: slugify(publishSlug || page.title) });
        pageId = created.id;
      } else {
        await api.updatePage(pageId, {
          title: page.title,
          slug: slugify(publishSlug || page.title),
          layoutVariant: page.layoutVariant,
          theme: page.theme,
          seo: page.seo,
          sections: page.sections,
        });
      }
      const updated = await api.publishPage(pageId!, action, slugify(publishSlug || page.title));
      setPage((prev) => ({
        ...prev,
        id: updated.id,
        slug: updated.slug,
        status: updated.status,
        publishedUrl: updated.publishedUrl,
        publishedAt: updated.publishedAt,
      }));
      setPublishSlug(updated.slug);
      setSaveLabel('Saved to Sheets');
      onNotify('success', action === 'publish' ? 'Landing page published.' : 'Landing page unpublished back to draft.');
    } catch (err) {
      setPublishError(err instanceof ApiError ? err.message : 'Publishing request failed.');
    } finally {
      setPublishing(false);
    }
  };

  const handleRegenerateSelected = async () => {
    if (!selectedSection) return;
    const supported = ['hero', 'features', 'howItWorks', 'stats', 'testimonials', 'faq', 'cta'];
    if (!supported.includes(selectedSection.type)) return;
    setRegenLoading(true);
    try {
      const hero = page.sections.find((s) => s.type === 'hero');
      const res = await api.regenerateSection({
        sectionType: selectedSection.type,
        pageTitle: page.title,
        category: page.category,
        brandName: hero?.brandName || page.title,
        currentHeading: selectedSection.heading,
        currentSubheading: selectedSection.subheading,
        instruction: regenNote.trim() || undefined,
      });
      const data = res.section;
      updateSection(selectedSection.id, (sec) => {
        const next: PageSection = { ...sec };
        if (data.kicker !== undefined) next.kicker = String(data.kicker);
        if (data.heading !== undefined) next.heading = String(data.heading);
        if (data.subheading !== undefined) next.subheading = String(data.subheading);
        if (data.primaryCtaText !== undefined) next.primaryCtaText = String(data.primaryCtaText);
        if (data.secondaryCtaText !== undefined) next.secondaryCtaText = String(data.secondaryCtaText);
        if (Array.isArray(data.features)) {
          next.features = (data.features as Array<{ meta?: string; title: string; description: string }>).map((f, i) => ({
            id: createId('ft'),
            meta: f.meta || String(i + 1).padStart(2, '0'),
            title: f.title,
            description: f.description,
          }));
        }
        if (Array.isArray(data.steps)) {
          next.steps = (data.steps as Array<{ number?: string; title: string; description: string }>).map((s, i) => ({
            id: createId('st'),
            number: s.number || String(i + 1).padStart(2, '0'),
            title: s.title,
            description: s.description,
          }));
        }
        if (Array.isArray(data.stats)) {
          next.stats = (data.stats as Array<{ value: string; label: string; context: string }>).map((s) => ({
            id: createId('ms'),
            ...s,
          }));
        }
        if (Array.isArray(data.testimonials)) {
          next.testimonials = (data.testimonials as Array<{ quote: string; author: string; role: string; company: string }>).map((t, i) => ({
            id: createId('tm'),
            ...t,
            avatarUrl: MALE_AVATAR_LIST[i % MALE_AVATAR_LIST.length],
          }));
        }
        if (Array.isArray(data.faqs)) {
          next.faqs = (data.faqs as Array<{ question: string; answer: string }>).map((fq) => ({
            id: createId('fq'),
            ...fq,
          }));
        }
        return next;
      });
      setRegenNote('');
      onNotify('success', `Updated "${selectedSection.label}" with AI.`);
    } catch (err) {
      onNotify('error', err instanceof ApiError ? err.message : 'Regeneration failed.');
    } finally {
      setRegenLoading(false);
    }
  };

  const exportFiles = useMemo(() => {
    if (!showExport) return { html: '', css: '', js: '', text: '' };
    return {
      html: generateExportHtml(page, { inlineAssets: false }),
      css: generateExportCss(page),
      js: generateExportJs(),
      text: generatePlainTextCopy(page),
    };
  }, [showExport, page]);

  const handleDownloadZip = () => {
    const slug = slugify(page.slug || page.title);
    const readme = `# ${page.title}\n\nExported from Pageframe.\n\n## Files\n- index.html — Semantic HTML5 landing page\n- styles.css — Responsive CSS3 stylesheet\n- script.js — Mobile navigation, FAQ accordion, and form validation\n- page-schema.json — Structured Pageframe document\n\n## Deploy\nUpload index.html, styles.css, and script.js to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, or S3).\n`;
    const blob = createZipBlob([
      { name: 'index.html', content: generateExportHtml(page, { inlineAssets: false }) },
      { name: 'styles.css', content: generateExportCss(page) },
      { name: 'script.js', content: generateExportJs() },
      { name: 'page-schema.json', content: JSON.stringify(page, null, 2) },
      { name: 'README.md', content: readme },
    ]);
    downloadBlob(`${slug}-source.zip`, blob);
    onNotify('success', `Downloaded ${slug}-source.zip`);
  };

  const handleCopy = async (content: string, label: string) => {
    try {
      await navigator.clipboard.writeText(content);
      onNotify('success', `${label} copied.`);
    } catch {
      onNotify('error', 'Clipboard copy was blocked by your browser.');
    }
  };

  const canRegenSelected = selectedSection && ['hero', 'features', 'howItWorks', 'stats', 'testimonials', 'faq', 'cta'].includes(selectedSection.type);

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-slate-100 text-slate-900 lg:overflow-hidden">
      {/* Editor Top Toolbar */}
      <header className="h-14 bg-navy-900 text-white border-b border-navy-800 px-3 sm:px-4 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => navigate(user ? '/dashboard' : '/templates')}
            aria-label="Exit editor"
            className="p-2 rounded-md text-slate-300 hover:text-white hover:bg-navy-800 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <input
            type="text"
            value={page.title}
            onChange={(e) => setPage((prev) => ({ ...prev, title: e.target.value }))}
            aria-label="Landing page title"
            className="bg-transparent border border-transparent hover:border-navy-700 focus:border-blue-500 focus:bg-navy-950 rounded px-2 py-1 text-sm font-display font-semibold text-white min-w-0 w-36 sm:w-56 focus:outline-none truncate"
          />
          <span className="hidden xl:inline text-xs text-slate-400 whitespace-nowrap">{saveLabel}</span>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-md bg-navy-800 border border-navy-700">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
              className="p-1.5 rounded text-slate-300 hover:text-white disabled:opacity-35"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              aria-label="Redo"
              title="Redo (Ctrl+Shift+Z)"
              className="p-1.5 rounded text-slate-300 hover:text-white disabled:opacity-35"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-md bg-navy-800 border border-navy-700">
            <button type="button" onClick={() => setViewport('desktop')} aria-label="Desktop preview" className={`p-1.5 rounded ${viewport === 'desktop' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'}`}>
              <Monitor className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => setViewport('tablet')} aria-label="Tablet preview" className={`p-1.5 rounded ${viewport === 'tablet' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'}`}>
              <Tablet className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => setViewport('mobile')} aria-label="Mobile preview" className={`p-1.5 rounded ${viewport === 'mobile' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'}`}>
              <Smartphone className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md text-slate-200 hover:bg-navy-800 whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </button>
          <button
            type="button"
            onClick={() => void handleSaveCloud()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-navy-700 text-slate-100 hover:bg-navy-800 whitespace-nowrap disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{saving ? 'Saving…' : 'Save'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowExport(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-navy-700 text-slate-100 hover:bg-navy-800 whitespace-nowrap"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPublishError('');
              setPublishSlug(page.slug || slugify(page.title));
              setShowPublish(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md brand-gradient brand-gradient-hover text-white whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Publish</span>
          </button>
        </div>
      </header>

      {/* Compact mobile undo/redo and save status strip */}
      <div className="flex md:hidden items-center justify-between px-3 py-1.5 bg-navy-950 text-slate-300 border-b border-navy-800 text-xs">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            aria-label="Undo"
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-navy-800 text-slate-200 disabled:opacity-35"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            aria-label="Redo"
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-navy-800 text-slate-200 disabled:opacity-35"
          >
            <Redo2 className="w-3.5 h-3.5" />
            <span>Redo</span>
          </button>
        </div>
        <span className="text-[11px] text-slate-400 truncate">{saveLabel}</span>
      </div>

      {/* Main 3-Pane Editor Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left Sidebar: Sections & Theme */}
        <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col shrink-0 lg:h-full">
          <div className="p-2 border-b border-slate-200 grid grid-cols-2 gap-1 bg-slate-50">
            <button
              type="button"
              onClick={() => setLeftTab('sections')}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded ${
                leftTab === 'sections' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Sections</span>
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('theme')}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded ${
                leftTab === 'theme' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Theme & SEO</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 max-h-64 lg:max-h-none">
            {leftTab === 'sections' ? (
              <div className="space-y-1.5">
                {page.sections.map((sec, idx) => {
                  const active = sec.id === selectedId;
                  return (
                    <div
                      key={sec.id}
                      className={`group flex items-center justify-between gap-1 px-2.5 py-2 rounded-md border text-xs ${
                        active
                          ? 'border-blue-600 bg-blue-50/70 text-navy-900 font-semibold'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(sec.id)}
                        className="flex-1 text-left truncate"
                      >
                        {sec.label}
                      </button>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Move ${sec.label} up`}
                          className="p-1 text-slate-500 hover:text-navy-900 disabled:opacity-25"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          disabled={idx === page.sections.length - 1}
                          aria-label={`Move ${sec.label} down`}
                          className="p-1 text-slate-500 hover:text-navy-900 disabled:opacity-25"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateSection(sec.id, (s) => ({ ...s, visible: !s.visible }))}
                          aria-label={sec.visible ? `Hide ${sec.label}` : `Show ${sec.label}`}
                          className="p-1 text-slate-500 hover:text-navy-900"
                        >
                          {sec.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>
                  );
                })}

                <div className="relative pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddMenu((v) => !v)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-md border border-dashed border-slate-300 text-slate-700 hover:bg-slate-50"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Section</span>
                  </button>
                  {showAddMenu && (
                    <div className="mt-1.5 p-1 bg-white border border-slate-200 rounded-md shadow-lg space-y-0.5">
                      {ADDABLE_SECTIONS.map((item) => (
                        <button
                          key={item.type}
                          type="button"
                          onClick={() => addSection(item.type)}
                          className="w-full text-left px-2.5 py-1.5 text-xs rounded text-slate-700 hover:bg-slate-100"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-5 text-xs">
                <div>
                  <p className="font-semibold text-slate-700 mb-2">Color presets</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {THEME_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => setPage((prev) => ({ ...prev, theme: { ...preset.theme } }))}
                        className="p-2 rounded border border-slate-200 hover:border-blue-500 text-left"
                      >
                        <div className="flex gap-1 mb-1">
                          {preset.swatchClasses.map((cls, i) => (
                            <span
                              key={i}
                              className={`w-3.5 h-3.5 rounded-sm border border-slate-300 ${cls}`}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] font-medium text-slate-800 block truncate">{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="font-semibold text-slate-700">Custom colors</p>
                  {(
                    [
                      ['primaryColor', 'Primary / Navy'],
                      ['accentColor', 'Accent / Button'],
                      ['backgroundColor', 'Background'],
                      ['surfaceColor', 'Surface tint'],
                      ['textColor', 'Body text'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="flex items-center justify-between gap-2">
                      <span className="text-slate-600">{label}</span>
                      <input
                        type="color"
                        value={page.theme[key]}
                        onChange={(e) =>
                          setPage((prev) => ({ ...prev, theme: { ...prev.theme, [key]: e.target.value } }))
                        }
                        className="w-8 h-6 p-0 border border-slate-300 rounded cursor-pointer"
                      />
                    </label>
                  ))}
                  <label className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-slate-600">Dark hero section</span>
                    <input
                      type="checkbox"
                      checked={page.theme.darkHero}
                      onChange={(e) =>
                        setPage((prev) => ({ ...prev, theme: { ...prev.theme, darkHero: e.target.checked } }))
                      }
                    />
                  </label>
                </div>

                <div>
                  <label htmlFor="ed-layout" className="block font-semibold text-slate-700 mb-1">Layout variant</label>
                  <select
                    id="ed-layout"
                    value={page.layoutVariant}
                    onChange={(e) => setPage((prev) => ({ ...prev, layoutVariant: e.target.value as LayoutVariant }))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md bg-white"
                  >
                    {LAYOUT_VARIANTS.map((v) => (
                      <option key={v.id} value={v.id}>{v.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ed-font" className="block font-semibold text-slate-700 mb-1">Font pairing</label>
                  <select
                    id="ed-font"
                    value={page.theme.fontPairing}
                    onChange={(e) =>
                      setPage((prev) => ({ ...prev, theme: { ...prev.theme, fontPairing: e.target.value as FontPairingId } }))
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md bg-white"
                  >
                    {Object.values(FONT_PAIRINGS).map((f) => (
                      <option key={f.id} value={f.id}>{f.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ed-radius" className="block font-semibold text-slate-700 mb-1">Corner radius</label>
                  <select
                    id="ed-radius"
                    value={page.theme.borderRadius}
                    onChange={(e) =>
                      setPage((prev) => ({ ...prev, theme: { ...prev.theme, borderRadius: e.target.value as 'sharp' | 'medium' | 'soft' } }))
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md bg-white"
                  >
                    <option value="sharp">Sharp (4px)</option>
                    <option value="medium">Medium (8px)</option>
                    <option value="soft">Soft (14px)</option>
                  </select>
                </div>

                <div className="pt-3 border-t border-slate-200 space-y-2.5">
                  <p className="font-semibold text-slate-700">SEO metadata</p>
                  <div>
                    <label htmlFor="ed-seo-title" className="block text-slate-600 mb-1">Meta title</label>
                    <input
                      id="ed-seo-title"
                      type="text"
                      value={page.seo.title}
                      onChange={(e) => setPage((prev) => ({ ...prev, seo: { ...prev.seo, title: e.target.value } }))}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="ed-seo-desc" className="block text-slate-600 mb-1">Meta description</label>
                    <textarea
                      id="ed-seo-desc"
                      rows={3}
                      value={page.seo.description}
                      onChange={(e) => setPage((prev) => ({ ...prev, seo: { ...prev.seo, description: e.target.value } }))}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="ed-seo-kw" className="block text-slate-600 mb-1">Keywords</label>
                    <input
                      id="ed-seo-kw"
                      type="text"
                      value={page.seo.keywords}
                      onChange={(e) => setPage((prev) => ({ ...prev, seo: { ...prev.seo, keywords: e.target.value } }))}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Center Live Canvas */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-6 flex justify-center items-start min-h-[460px]">
          <div
            className={`bg-white rounded-lg border border-slate-300 shadow-sm overflow-hidden transition-all duration-200 ${
              viewport === 'mobile' ? 'w-[390px] max-w-full' : viewport === 'tablet' ? 'w-[768px] max-w-full' : 'w-full'
            }`}
          >
            <PageRenderer
              page={page}
              interactive
              selectedSectionId={selectedId}
              onSelectSection={setSelectedId}
              onInlineEdit={(secId, field, value) =>
                updateSection(secId, (s) => ({ ...s, [field]: value }))
              }
            />
          </div>
        </main>

        {/* Right Inspector Panel */}
        <aside className="w-full lg:w-80 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col shrink-0 lg:h-full">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50">
            <p className="text-xs font-display font-bold text-navy-900 truncate">
              {selectedSection ? `Edit: ${selectedSection.label}` : 'Inspector'}
            </p>
            {selectedSection && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => duplicateSection(selectedSection)}
                  aria-label="Duplicate section"
                  title="Duplicate section"
                  className="p-1.5 rounded text-slate-600 hover:bg-slate-200"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteSection(selectedSection.id)}
                  disabled={page.sections.length <= 1}
                  aria-label="Delete section"
                  title="Delete section"
                  className="p-1.5 rounded text-red-600 hover:bg-red-50 disabled:opacity-30"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            {!selectedSection ? (
              <p className="text-slate-500">Click any section on the canvas or in the left outline to edit its contents.</p>
            ) : (
              <>
                {canRegenSelected && (
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                    <p className="font-semibold text-navy-900">Regenerate with AI</p>
                    <input
                      type="text"
                      value={regenNote}
                      onChange={(e) => setRegenNote(e.target.value)}
                      placeholder="Optional tone or focus note…"
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                    />
                    <button
                      type="button"
                      disabled={regenLoading}
                      onClick={() => void handleRegenerateSelected()}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 font-semibold rounded bg-navy-900 text-white hover:bg-navy-800 disabled:opacity-50"
                    >
                      {regenLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                      <span>Regenerate Section</span>
                    </button>
                  </div>
                )}

                {selectedSection.type === 'hero' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Brand name (header)</label>
                    <input
                      type="text"
                      value={selectedSection.brandName || ''}
                      onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, brandName: e.target.value }))}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                    />
                  </div>
                )}

                {['hero', 'features', 'howItWorks', 'testimonials', 'pricing', 'faq', 'contact'].includes(selectedSection.type) && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Kicker / eyebrow</label>
                    <input
                      type="text"
                      value={selectedSection.kicker || ''}
                      onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, kicker: e.target.value }))}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                    />
                  </div>
                )}

                {selectedSection.type !== 'footer' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Heading</label>
                    <textarea
                      rows={2}
                      value={selectedSection.heading || ''}
                      onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, heading: e.target.value }))}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                    />
                  </div>
                )}

                {['hero', 'features', 'pricing', 'cta', 'contact'].includes(selectedSection.type) && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Subheading / paragraph</label>
                    <textarea
                      rows={3}
                      value={selectedSection.subheading || ''}
                      onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, subheading: e.target.value }))}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                    />
                  </div>
                )}

                {['hero', 'cta', 'contact'].includes(selectedSection.type) && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Primary button</label>
                      <input
                        type="text"
                        value={selectedSection.primaryCtaText || ''}
                        onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, primaryCtaText: e.target.value }))}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                      />
                    </div>
                    {selectedSection.type !== 'contact' && (
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Button link</label>
                        <input
                          type="text"
                          value={selectedSection.primaryCtaHref || '#contact'}
                          onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, primaryCtaHref: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                        />
                      </div>
                    )}
                  </div>
                )}

                {selectedSection.type === 'hero' && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Secondary button</label>
                        <input
                          type="text"
                          value={selectedSection.secondaryCtaText || ''}
                          onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, secondaryCtaText: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Secondary link</label>
                        <input
                          type="text"
                          value={selectedSection.secondaryCtaHref || '#features'}
                          onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, secondaryCtaHref: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 space-y-2">
                      <p className="font-semibold text-slate-700">Hero visual</p>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomImageUrl(selectedSection.imageUrl || '');
                          setImagePickerOpen(true);
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded border border-slate-300 font-semibold text-slate-800 hover:bg-slate-50"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Change Image or Artwork</span>
                      </button>
                      <div>
                        <label className="block text-slate-600 mb-1">Image alt text</label>
                        <input
                          type="text"
                          value={selectedSection.imageAlt || ''}
                          onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, imageAlt: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                        />
                      </div>
                    </div>
                  </>
                )}

                {selectedSection.type === 'logos' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Partner names (comma-separated)</label>
                    <textarea
                      rows={3}
                      value={(selectedSection.logos || []).join(', ')}
                      onChange={(e) =>
                        updateSection(selectedSection.id, (s) => ({
                          ...s,
                          logos: e.target.value.split(',').map((v) => v.trim()).filter(Boolean),
                        }))
                      }
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                    />
                  </div>
                )}

                {selectedSection.type === 'features' && (
                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-700">Feature items</p>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            features: [
                              ...(s.features || []),
                              { id: createId('ft'), meta: String((s.features?.length || 0) + 1).padStart(2, '0'), title: 'New feature', description: 'Describe the benefit.' },
                            ],
                          }))
                        }
                        className="text-blue-700 font-semibold hover:underline"
                      >
                        + Add
                      </button>
                    </div>
                    {(selectedSection.features || []).map((f, idx) => (
                      <div key={f.id} className="p-2.5 rounded border border-slate-200 space-y-1.5 bg-slate-50">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={f.meta || ''}
                            onChange={(e) =>
                              updateSection(selectedSection.id, (s) => ({
                                ...s,
                                features: s.features?.map((it, i) => (i === idx ? { ...it, meta: e.target.value } : it)),
                              }))
                            }
                            placeholder="Label"
                            className="w-24 px-2 py-1 border border-slate-300 rounded bg-white"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateSection(selectedSection.id, (s) => ({
                                ...s,
                                features: s.features?.filter((_, i) => i !== idx),
                              }))
                            }
                            className="text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                        <input
                          type="text"
                          value={f.title}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              features: s.features?.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it)),
                            }))
                          }
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white font-medium"
                        />
                        <textarea
                          rows={2}
                          value={f.description}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              features: s.features?.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it)),
                            }))
                          }
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {selectedSection.type === 'howItWorks' && (
                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-700">Steps</p>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            steps: [
                              ...(s.steps || []),
                              { id: createId('st'), number: String((s.steps?.length || 0) + 1).padStart(2, '0'), title: 'New step', description: 'Explain what happens next.' },
                            ],
                          }))
                        }
                        className="text-blue-700 font-semibold hover:underline"
                      >
                        + Add
                      </button>
                    </div>
                    {(selectedSection.steps || []).map((st, idx) => (
                      <div key={st.id} className="p-2.5 rounded border border-slate-200 space-y-1.5 bg-slate-50">
                        <div className="flex justify-between">
                          <span className="font-mono text-slate-500">{st.number}</span>
                          <button
                            type="button"
                            onClick={() => updateSection(selectedSection.id, (s) => ({ ...s, steps: s.steps?.filter((_, i) => i !== idx) }))}
                            className="text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                        <input
                          type="text"
                          value={st.title}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              steps: s.steps?.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it)),
                            }))
                          }
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white"
                        />
                        <textarea
                          rows={2}
                          value={st.description}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              steps: s.steps?.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it)),
                            }))
                          }
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {selectedSection.type === 'stats' && (
                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <p className="font-semibold text-slate-700">Metric items</p>
                    {(selectedSection.stats || []).map((st, idx) => (
                      <div key={st.id} className="p-2.5 rounded border border-slate-200 space-y-1.5 bg-slate-50">
                        <input
                          type="text"
                          value={st.value}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              stats: s.stats?.map((it, i) => (i === idx ? { ...it, value: e.target.value } : it)),
                            }))
                          }
                          placeholder="Value (e.g. 48 hrs)"
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white font-semibold"
                        />
                        <input
                          type="text"
                          value={st.label}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              stats: s.stats?.map((it, i) => (i === idx ? { ...it, label: e.target.value } : it)),
                            }))
                          }
                          placeholder="Label"
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white"
                        />
                        <input
                          type="text"
                          value={st.context}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              stats: s.stats?.map((it, i) => (i === idx ? { ...it, context: e.target.value } : it)),
                            }))
                          }
                          placeholder="Context / timeframe"
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {selectedSection.type === 'testimonials' && (
                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-700">Testimonials</p>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            testimonials: [
                              ...(s.testimonials || []),
                              {
                                id: createId('tm'),
                                quote: 'Add a concrete outcome quote from a verified customer.',
                                author: 'Daniel Brooks',
                                role: 'Director',
                                company: 'Company',
                                avatarUrl: MALE_AVATAR_LIST[(s.testimonials?.length || 0) % MALE_AVATAR_LIST.length],
                              },
                            ],
                          }))
                        }
                        className="text-blue-700 font-semibold hover:underline"
                      >
                        + Add
                      </button>
                    </div>
                    {(selectedSection.testimonials || []).map((t, idx) => (
                      <div key={t.id} className="p-2.5 rounded border border-slate-200 space-y-1.5 bg-slate-50">
                        <div className="flex items-center justify-between">
                          <div className="flex gap-1">
                            {MALE_AVATAR_LIST.map((av, avIdx) => (
                              <button
                                key={av}
                                type="button"
                                onClick={() =>
                                  updateSection(selectedSection.id, (s) => ({
                                    ...s,
                                    testimonials: s.testimonials?.map((it, i) => (i === idx ? { ...it, avatarUrl: av } : it)),
                                  }))
                                }
                                aria-label={`Select male portrait ${avIdx + 1}`}
                                className={`w-6 h-6 rounded-full overflow-hidden border ${t.avatarUrl === av ? 'border-blue-600 ring-1 ring-blue-600' : 'border-slate-300'}`}
                              >
                                <SafeImage src={av} alt="Male portrait" className="w-full h-full object-cover" />
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => updateSection(selectedSection.id, (s) => ({ ...s, testimonials: s.testimonials?.filter((_, i) => i !== idx) }))}
                            className="text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={t.quote}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              testimonials: s.testimonials?.map((it, i) => (i === idx ? { ...it, quote: e.target.value } : it)),
                            }))
                          }
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white"
                        />
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            value={t.author}
                            onChange={(e) =>
                              updateSection(selectedSection.id, (s) => ({
                                ...s,
                                testimonials: s.testimonials?.map((it, i) => (i === idx ? { ...it, author: e.target.value } : it)),
                              }))
                            }
                            placeholder="Author"
                            className="px-2 py-1 border border-slate-300 rounded bg-white"
                          />
                          <input
                            type="text"
                            value={t.role}
                            onChange={(e) =>
                              updateSection(selectedSection.id, (s) => ({
                                ...s,
                                testimonials: s.testimonials?.map((it, i) => (i === idx ? { ...it, role: e.target.value } : it)),
                              }))
                            }
                            placeholder="Role"
                            className="px-2 py-1 border border-slate-300 rounded bg-white"
                          />
                        </div>
                        <input
                          type="text"
                          value={t.company}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              testimonials: s.testimonials?.map((it, i) => (i === idx ? { ...it, company: e.target.value } : it)),
                            }))
                          }
                          placeholder="Company"
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {selectedSection.type === 'faq' && (
                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-700">Questions</p>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            faqs: [...(s.faqs || []), { id: createId('fq'), question: 'New question?', answer: 'Clear answer.' }],
                          }))
                        }
                        className="text-blue-700 font-semibold hover:underline"
                      >
                        + Add
                      </button>
                    </div>
                    {(selectedSection.faqs || []).map((fq, idx) => (
                      <div key={fq.id} className="p-2.5 rounded border border-slate-200 space-y-1.5 bg-slate-50">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => updateSection(selectedSection.id, (s) => ({ ...s, faqs: s.faqs?.filter((_, i) => i !== idx) }))}
                            className="text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                        <input
                          type="text"
                          value={fq.question}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              faqs: s.faqs?.map((it, i) => (i === idx ? { ...it, question: e.target.value } : it)),
                            }))
                          }
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white font-medium"
                        />
                        <textarea
                          rows={2}
                          value={fq.answer}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              faqs: s.faqs?.map((it, i) => (i === idx ? { ...it, answer: e.target.value } : it)),
                            }))
                          }
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {selectedSection.type === 'pricing' && (
                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <p className="font-semibold text-slate-700">Pricing tiers</p>
                    {(selectedSection.pricingTiers || []).map((tier, idx) => (
                      <div key={tier.id} className="p-2.5 rounded border border-slate-200 space-y-1.5 bg-slate-50">
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            value={tier.name}
                            onChange={(e) =>
                              updateSection(selectedSection.id, (s) => ({
                                ...s,
                                pricingTiers: s.pricingTiers?.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it)),
                              }))
                            }
                            placeholder="Plan"
                            className="px-2 py-1 border border-slate-300 rounded bg-white font-medium"
                          />
                          <input
                            type="text"
                            value={tier.price}
                            onChange={(e) =>
                              updateSection(selectedSection.id, (s) => ({
                                ...s,
                                pricingTiers: s.pricingTiers?.map((it, i) => (i === idx ? { ...it, price: e.target.value } : it)),
                              }))
                            }
                            placeholder="$29"
                            className="px-2 py-1 border border-slate-300 rounded bg-white"
                          />
                        </div>
                        <input
                          type="text"
                          value={tier.ctaText}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              pricingTiers: s.pricingTiers?.map((it, i) => (i === idx ? { ...it, ctaText: e.target.value } : it)),
                            }))
                          }
                          placeholder="CTA text"
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white"
                        />
                        <textarea
                          rows={3}
                          value={(tier.features || []).join('\n')}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              pricingTiers: s.pricingTiers?.map((it, i) =>
                                i === idx ? { ...it, features: e.target.value.split('\n').filter(Boolean) } : it
                              ),
                            }))
                          }
                          placeholder="One feature per line"
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {selectedSection.type === 'contact' && (
                  <div className="space-y-2.5 pt-2 border-t border-slate-200">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Contact email</label>
                      <input
                        type="email"
                        value={selectedSection.contactEmail || ''}
                        onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, contactEmail: e.target.value }))}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                      <input
                        type="text"
                        value={selectedSection.contactPhone || ''}
                        onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, contactPhone: e.target.value }))}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Location / address</label>
                      <input
                        type="text"
                        value={selectedSection.contactAddress || ''}
                        onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, contactAddress: e.target.value }))}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                      />
                    </div>
                  </div>
                )}

                {selectedSection.type === 'footer' && (
                  <div className="space-y-2.5">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Brand name</label>
                      <input
                        type="text"
                        value={selectedSection.brandName || ''}
                        onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, brandName: e.target.value }))}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Footer notice</label>
                      <input
                        type="text"
                        value={selectedSection.footerNote || ''}
                        onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, footerNote: e.target.value }))}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Image & Artwork Picker Modal */}
      {imagePickerOpen && selectedSection && (
        <div className="fixed inset-0 z-50 bg-navy-950/75 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Choose visual">
          <div className="bg-white rounded-xl border border-slate-200 max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-navy-900">Select visual asset</h2>
                <p className="text-xs text-slate-500">Verified male-only studio photography and built-in vector scene illustrations.</p>
              </div>
              <button type="button" onClick={() => setImagePickerOpen(false)} aria-label="Close" className="p-1.5 rounded hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2.5">Verified male-only photography</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {MALE_IMAGE_GALLERY.map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => {
                        updateSection(selectedSection.id, (s) => ({ ...s, imageUrl: img.url, imageAlt: img.alt, sceneId: 'none' }));
                        setImagePickerOpen(false);
                      }}
                      className="rounded-lg border border-slate-200 overflow-hidden hover:border-blue-600 text-left"
                    >
                      <SafeImage src={img.url} alt={img.alt} className="w-full h-28 object-cover" />
                      <p className="p-2 text-[11px] font-medium text-slate-800 truncate">{img.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2.5">Built-in vector artwork scenes</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {SCENE_ARTWORK_OPTIONS.filter((o) => o.id !== 'none').map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        updateSection(selectedSection.id, (s) => ({ ...s, sceneId: opt.id as SceneArtworkId }));
                        setImagePickerOpen(false);
                      }}
                      className="rounded-lg border border-slate-200 overflow-hidden hover:border-blue-600 text-left"
                    >
                      <div className="h-24 overflow-hidden">
                        <SceneArtwork sceneId={opt.id} primaryColor={page.theme.primaryColor} accentColor={page.theme.accentColor} />
                      </div>
                      <p className="p-2 text-[11px] font-medium text-slate-800 truncate">{opt.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-700 mb-1">Or paste an HTTPS image URL</p>
                <p className="text-[11px] text-slate-500 mb-2">Use professional male-only photography for any human subjects.</p>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={customImageUrl}
                    onChange={(e) => setCustomImageUrl(e.target.value)}
                    placeholder="https://example.com/photo.jpg"
                    className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const clean = safeImageUrl(customImageUrl);
                      if (!clean) {
                        onNotify('error', 'Enter a valid http:// or https:// image URL.');
                        return;
                      }
                      updateSection(selectedSection.id, (s) => ({ ...s, imageUrl: clean, sceneId: 'none' }));
                      setImagePickerOpen(false);
                    }}
                    className="px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800"
                  >
                    Apply URL
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 bg-navy-950/85 flex flex-col" role="dialog" aria-modal="true" aria-label="Full page preview">
          <div className="h-14 bg-navy-900 text-white border-b border-navy-800 px-4 flex items-center justify-between gap-4 shrink-0">
            <span className="font-display text-sm font-bold truncate">{page.title} — Preview</span>
            <div className="flex items-center gap-1 p-0.5 rounded bg-navy-800">
              <button type="button" onClick={() => setViewport('desktop')} aria-label="Desktop preview" className={`p-1.5 rounded ${viewport === 'desktop' ? 'bg-blue-600' : ''}`}><Monitor className="w-4 h-4" /></button>
              <button type="button" onClick={() => setViewport('tablet')} aria-label="Tablet preview" className={`p-1.5 rounded ${viewport === 'tablet' ? 'bg-blue-600' : ''}`}><Tablet className="w-4 h-4" /></button>
              <button type="button" onClick={() => setViewport('mobile')} aria-label="Mobile preview" className={`p-1.5 rounded ${viewport === 'mobile' ? 'bg-blue-600' : ''}`}><Smartphone className="w-4 h-4" /></button>
            </div>
            <button type="button" onClick={() => setShowPreview(false)} className="px-3 py-1.5 text-xs font-semibold rounded bg-white text-navy-900">
              Back to Editor
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center">
            <div className={`bg-white rounded-lg overflow-hidden h-fit ${viewport === 'mobile' ? 'w-[390px] max-w-full' : viewport === 'tablet' ? 'w-[768px] max-w-full' : 'w-full max-w-6xl'}`}>
              <PageRenderer page={page} />
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExport && (
        <div className="fixed inset-0 z-50 bg-navy-950/75 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Export landing page">
          <div className="bg-white rounded-xl border border-slate-200 max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-bold text-navy-900">Export source files</h2>
                <p className="text-xs text-slate-500">Clean, semantic HTML5, CSS3, and vanilla JavaScript ready for any static host.</p>
              </div>
              <button type="button" onClick={() => setShowExport(false)} aria-label="Close export modal" className="p-1.5 rounded hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
              <div className="inline-flex gap-1 p-1 bg-slate-200/70 rounded-md">
                {(
                  [
                    ['html', 'index.html'],
                    ['css', 'styles.css'],
                    ['js', 'script.js'],
                    ['text', 'Plain Copy'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setExportTab(id)}
                    className={`px-3 py-1 text-xs font-semibold rounded ${exportTab === id ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopy(exportFiles[exportTab], exportTab.toUpperCase())}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const names = { html: 'index.html', css: 'styles.css', js: 'script.js', text: 'copy.txt' };
                    downloadTextFile(names[exportTab], exportFiles[exportTab]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download File</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadZip}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded bg-navy-900 text-white hover:bg-navy-800"
                >
                  <FileArchive className="w-3.5 h-3.5" />
                  <span>Download ZIP Bundle</span>
                </button>
              </div>
            </div>
            <pre className="flex-1 overflow-auto p-5 bg-navy-950 text-slate-200 font-mono text-xs leading-relaxed">
              <code>{exportFiles[exportTab]}</code>
            </pre>
          </div>
        </div>
      )}

      {/* Publish Modal (Strictly Honest — Never Shows Fake URL) */}
      {showPublish && (
        <div className="fixed inset-0 z-50 bg-navy-950/75 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Publish landing page">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-navy-900">Publish landing page</h2>
              <button type="button" onClick={() => setShowPublish(false)} aria-label="Close publish modal" className="p-1.5 rounded hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {!status?.sheetsConfigured ? (
                <div className="p-4 rounded-lg border border-amber-200 bg-amber-50 text-amber-950 space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold">Hosting backend not configured</p>
                      <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                        Pageframe only generates real shareable URLs when Google Sheets (GOOGLE_APPS_SCRIPT_URL) and server hosting are connected. No placeholder link is shown.
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowPublish(false);
                        navigate('/setup');
                      }}
                      className="px-3.5 py-2 text-xs font-semibold rounded bg-navy-900 text-white"
                    >
                      Open Setup Guide
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPublish(false);
                        setShowExport(true);
                      }}
                      className="px-3.5 py-2 text-xs font-semibold rounded border border-amber-300 bg-white text-amber-950"
                    >
                      Export HTML/ZIP Instead
                    </button>
                  </div>
                </div>
              ) : !user ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-700">Sign in to save this page to Google Sheets and publish it to a live URL.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPublish(false);
                      navigate('/auth');
                    }}
                    className="px-4 py-2 text-xs font-semibold rounded bg-navy-900 text-white"
                  >
                    Sign In to Publish
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <label htmlFor="pub-slug" className="block text-xs font-semibold text-slate-700 mb-1">
                      URL slug
                    </label>
                    <div className="flex items-center border border-slate-300 rounded-md overflow-hidden">
                      <span className="px-2.5 py-2 text-xs bg-slate-100 text-slate-600 border-r border-slate-300 truncate max-w-[180px]">
                        {status.appUrl ? `${status.appUrl}/p/` : '/p/'}
                      </span>
                      <input
                        id="pub-slug"
                        type="text"
                        value={publishSlug}
                        onChange={(e) => setPublishSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                        className="flex-1 px-2.5 py-2 text-xs text-slate-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  {page.status === 'published' && page.publishedUrl && (
                    <div className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-950 space-y-2">
                      <p className="flex items-center gap-1.5 text-xs font-semibold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>Published live</span>
                      </p>
                      <div className="flex items-center gap-2">
                        <a
                          href={safeUrl(page.publishedUrl, '#')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-emerald-900 underline truncate flex-1"
                        >
                          {page.publishedUrl}
                        </a>
                        <button
                          type="button"
                          onClick={() => void handleCopy(page.publishedUrl || '', 'Published URL')}
                          className="p-1.5 rounded border border-emerald-300 bg-white text-emerald-900"
                          aria-label="Copy published URL"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={safeUrl(page.publishedUrl, '#')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded border border-emerald-300 bg-white text-emerald-900"
                          aria-label="Open published page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  )}

                  {publishError && (
                    <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2.5">
                      {publishError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                    {page.status === 'published' && page.id && (
                      <button
                        type="button"
                        disabled={publishing}
                        onClick={() => void handlePublishAction('unpublish')}
                        className="px-4 py-2 text-xs font-semibold rounded border border-slate-300 text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                      >
                        Unpublish
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={publishing}
                      onClick={() => void handlePublishAction('publish')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded brand-gradient text-white disabled:opacity-50"
                    >
                      {publishing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{page.status === 'published' ? 'Update Live Page' : 'Publish Now'}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
