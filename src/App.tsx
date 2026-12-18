import { useCallback, useRef, useState } from 'react';
import { LOCAL_DRAFT_KEY } from './config/constants.ts';
import { BUILTIN_TEMPLATES, templateToLandingPage } from './data/templates.ts';
import { AuthProvider, useAuth } from './hooks/useAuth.tsx';
import { useRouter } from './hooks/useRouter.ts';
import type { LandingPageData } from './types/index.ts';
import { createId } from './utils/sanitize.ts';
import { PublicLayout } from './layouts/PublicLayout.tsx';
import { Toast } from './components/Toast.tsx';
import type { ToastMessage } from './components/Toast.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { TemplatesPage } from './pages/TemplatesPage.tsx';
import { GeneratorPage } from './pages/GeneratorPage.tsx';
import { EditorPage } from './pages/EditorPage.tsx';
import { AuthPage } from './pages/AuthPage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { PricingPage } from './pages/PricingPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { SetupPage } from './pages/SetupPage.tsx';
import { LegalPage } from './pages/LegalPage.tsx';

function loadInitialEditorPage(): LandingPageData {
  try {
    const raw = localStorage.getItem(LOCAL_DRAFT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LandingPageData;
      if (parsed && Array.isArray(parsed.sections) && parsed.sections.length > 0 && parsed.theme) {
        return parsed;
      }
    }
  } catch {
    // Fall back to first starter template
  }
  return templateToLandingPage(BUILTIN_TEMPLATES[0]);
}

function AppRoutes() {
  const { pathname, search, navigate } = useRouter();
  const { user, status } = useAuth();
  const [editorPage, setEditorPage] = useState<LandingPageData>(() => loadInitialEditorPage());
  const [editorKey, setEditorKey] = useState(0);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((kind: 'success' | 'error' | 'info', text: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: createId('t'), kind, text });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4500);
  }, []);

  const openInEditor = useCallback(
    (page: LandingPageData) => {
      setEditorPage(page);
      setEditorKey((k) => k + 1);
      try {
        localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(page));
      } catch {
        // Ignore storage errors
      }
      navigate('/editor');
    },
    [navigate]
  );

  const normalized = pathname.replace(/\/+$/, '') || '/';

  // Full-bleed workspace routes
  if (normalized === '/editor') {
    return (
      <>
        <EditorPage
          key={editorKey}
          initialPage={editorPage}
          onPageChange={setEditorPage}
          navigate={navigate}
          onNotify={notify}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  if (normalized === '/dashboard') {
    const hasWorkspace = Boolean(status?.sheetsConfigured && user);
    const body = <DashboardPage navigate={navigate} onOpenInEditor={openInEditor} onNotify={notify} />;
    return hasWorkspace ? (
      <>
        {body}
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    ) : (
      <PublicLayout pathname={normalized} navigate={navigate}>
        {body}
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </PublicLayout>
    );
  }

  if (normalized === '/admin') {
    const hasAdminWorkspace = Boolean(status?.sheetsConfigured && user?.role === 'admin');
    const body = <AdminPage navigate={navigate} onOpenInEditor={openInEditor} onNotify={notify} />;
    return hasAdminWorkspace ? (
      <>
        {body}
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    ) : (
      <PublicLayout pathname={normalized} navigate={navigate}>
        {body}
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </PublicLayout>
    );
  }

  let content: React.ReactNode;
  switch (normalized) {
    case '/':
      content = <HomePage navigate={navigate} onOpenInEditor={openInEditor} />;
      break;
    case '/templates':
      content = <TemplatesPage searchQuery={search} onOpenInEditor={openInEditor} />;
      break;
    case '/generator':
      content = <GeneratorPage navigate={navigate} onOpenInEditor={openInEditor} onNotify={notify} />;
      break;
    case '/auth':
    case '/login':
    case '/register':
      content = (
        <AuthPage
          searchQuery={normalized === '/register' ? '?mode=register' : search}
          navigate={navigate}
          onNotify={notify}
        />
      );
      break;
    case '/pricing':
      content = <PricingPage navigate={navigate} />;
      break;
    case '/contact':
      content = <ContactPage navigate={navigate} />;
      break;
    case '/setup':
    case '/docs':
      content = <SetupPage onNotify={notify} />;
      break;
    case '/privacy':
      content = <LegalPage kind="privacy" />;
      break;
    case '/terms':
      content = <LegalPage kind="terms" />;
      break;
    default:
      content = (
        <div className="py-24 px-4 text-center max-w-md mx-auto space-y-4">
          <p className="text-xs font-mono text-slate-500">404</p>
          <h1 className="font-display text-2xl font-bold text-navy-900">Page not found</h1>
          <p className="text-sm text-slate-600">The page you requested does not exist or has moved.</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white"
          >
            Back to Homepage
          </button>
        </div>
      );
  }

  return (
    <PublicLayout pathname={normalized} navigate={navigate}>
      {content}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </PublicLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
