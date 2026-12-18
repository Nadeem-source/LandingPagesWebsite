import { useState } from 'react';
import { CheckCircle2, Copy, Download, MinusCircle } from 'lucide-react';
import { SHEETS_SCHEMA_DOCS } from '../config/constants.ts';
import { APPS_SCRIPT_CODE, APPS_SCRIPT_MANIFEST } from '../data/appsScriptSource.ts';
import { useAuth } from '../hooks/useAuth.tsx';
import { downloadTextFile } from '../utils/sanitize.ts';

interface SetupPageProps {
  onNotify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

export function SetupPage({ onNotify }: SetupPageProps) {
  const { status, refreshStatus } = useAuth();
  const [codeTab, setCodeTab] = useState<'code' | 'manifest'>('code');

  const copySource = async (content: string, label: string) => {
    try {
      await navigator.clipboard.writeText(content);
      onNotify('success', `${label} copied to clipboard.`);
    } catch {
      onNotify('error', 'Clipboard copy was blocked by your browser.');
    }
  };

  const checks = [
    { label: 'Server AI generation (Gemini)', ok: Boolean(status?.aiConfigured), detail: 'Configured via server-side environment variable.' },
    { label: 'Google Sheets & Apps Script API', ok: Boolean(status?.sheetsConfigured), detail: 'Requires GOOGLE_APPS_SCRIPT_URL and GOOGLE_APPS_SCRIPT_SECRET (16+ chars).' },
    { label: 'Public published page hosting (/p/:slug)', ok: Boolean(status?.hostingConfigured), detail: 'Enabled automatically once Google Sheets and APP_URL are configured.' },
    { label: 'External payment gateway', ok: Boolean(status?.paymentConfigured), detail: 'Optional. Requires PAYMENT_PROVIDER and HTTPS checkout URLs.' },
    { label: 'Outbound password reset webhook', ok: Boolean(status?.emailConfigured), detail: 'Optional. Requires EMAIL_WEBHOOK_URL.' },
  ];

  return (
    <div className="bg-slate-50 min-h-screen py-12 lg:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
        <header className="max-w-3xl">
          <p className="text-sm font-semibold text-blue-700 mb-2">Documentation & backend setup</p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-navy-900">
            Google Sheets, Apps Script, and deployment guide
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Pageframe pairs a React + Express application with a complete Google Apps Script Web App API storing all records inside your own Google Sheet. Secrets are configured exclusively in server environment variables — never in the browser.
          </p>
        </header>

        {/* 1. Environment Readiness (Read-Only Booleans) */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-navy-900">01. Server environment checklist</h2>
            <button
              type="button"
              onClick={() => void refreshStatus()}
              className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Re-check Status
            </button>
          </div>
          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {checks.map((c) => (
              <div key={c.label} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-navy-900">{c.label}</p>
                  <p className="text-xs text-slate-500">{c.detail}</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${c.ok ? 'text-emerald-700' : 'text-slate-600'}`}>
                  {c.ok ? <CheckCircle2 className="w-4 h-4" /> : <MinusCircle className="w-4 h-4" />}
                  <span>{c.ok ? 'Configured' : 'Not configured'}</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Google Sheets & Apps Script Steps */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-xl font-bold text-navy-900">02. Google Sheets & Apps Script setup</h2>
          <ol className="space-y-3 text-sm text-slate-700 list-decimal pl-5 leading-relaxed">
            <li>Create a new Google Sheet (for example, <strong>Pageframe Database</strong>).</li>
            <li>Open <strong>Extensions → Apps Script</strong> from the spreadsheet toolbar.</li>
            <li>Replace the default contents of <span className="font-mono text-xs">Code.gs</span> with the complete backend script below.</li>
            <li>In <strong>Project Settings</strong>, enable <strong>Show appsscript.json manifest file</strong> and copy the manifest tab contents into it.</li>
            <li>In <strong>Project Settings → Script Properties</strong>, add <span className="font-mono text-xs">API_SECRET</span> set to a strong random string (at least 32 characters).</li>
            <li>Open <span className="font-mono text-xs">Code.gs</span>, select the <span className="font-mono text-xs">setupDatabase</span> function, click <strong>Run</strong>, and grant Google Sheets permission. All 10 sheets will be created with styled headers and initial categories.</li>
            <li>Click <strong>Deploy → New deployment → Web app</strong>. Set <strong>Execute as: Me</strong> and <strong>Who has access: Anyone</strong>, then deploy and copy the Web App URL ending in <span className="font-mono text-xs">/exec</span>.</li>
            <li>Add <span className="font-mono text-xs">GOOGLE_APPS_SCRIPT_URL</span> (the <span className="font-mono text-xs">/exec</span> URL) and <span className="font-mono text-xs">GOOGLE_APPS_SCRIPT_SECRET</span> (matching your <span className="font-mono text-xs">API_SECRET</span>) to your server environment / Secrets panel and restart the server.</li>
          </ol>

          <div className="rounded-lg border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex gap-1 p-1 bg-slate-200/80 rounded-md">
                <button
                  type="button"
                  onClick={() => setCodeTab('code')}
                  className={`px-3 py-1 text-xs font-semibold rounded ${codeTab === 'code' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600'}`}
                >
                  apps-script/Code.gs
                </button>
                <button
                  type="button"
                  onClick={() => setCodeTab('manifest')}
                  className={`px-3 py-1 text-xs font-semibold rounded ${codeTab === 'manifest' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600'}`}
                >
                  apps-script/appsscript.json
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void copySource(codeTab === 'code' ? APPS_SCRIPT_CODE : APPS_SCRIPT_MANIFEST, codeTab === 'code' ? 'Code.gs' : 'appsscript.json')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-white border border-slate-300 text-slate-800 hover:bg-slate-50"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      codeTab === 'code' ? 'Code.gs' : 'appsscript.json',
                      codeTab === 'code' ? APPS_SCRIPT_CODE : APPS_SCRIPT_MANIFEST
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-navy-900 text-white hover:bg-navy-800"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>
            <pre className="p-5 bg-navy-950 text-slate-200 font-mono text-xs leading-relaxed max-h-[420px] overflow-auto">
              <code>{codeTab === 'code' ? APPS_SCRIPT_CODE : APPS_SCRIPT_MANIFEST}</code>
            </pre>
          </div>
        </section>

        {/* 3. 10-Sheet Database Schema */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-xl font-bold text-navy-900">03. Automatic 10-sheet database schema</h2>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <th className="py-3 px-4 font-semibold">Sheet</th>
                  <th className="py-3 px-4 font-semibold">Purpose</th>
                  <th className="py-3 px-4 font-semibold">Columns</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {SHEETS_SCHEMA_DOCS.map((sh) => (
                  <tr key={sh.name} className="align-top">
                    <td className="py-3 px-4 font-mono font-semibold text-navy-900 whitespace-nowrap">{sh.name}</td>
                    <td className="py-3 px-4 text-slate-700 min-w-[200px]">{sh.purpose}</td>
                    <td className="py-3 px-4 font-mono text-slate-500 leading-relaxed">{sh.columns.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4–7. AI, Admin, Deployment, Testing */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-display text-lg font-bold text-navy-900">04. AI API integration</h2>
            <p>
              AI endpoints live exclusively inside <span className="font-mono text-xs">server.ts</span> (<span className="font-mono text-xs">/api/ai/generate-page</span>, <span className="font-mono text-xs">/api/ai/regenerate-section</span>, and <span className="font-mono text-xs">/api/ai/assistant-tool</span>) using the official <span className="font-mono text-xs">@google/genai</span> Interactions API with <span className="font-mono text-xs">store: false</span>.
            </p>
            <p>
              The runtime credential is managed externally in your hosting environment&apos;s Secrets panel (<span className="font-mono text-xs">GEMINI_API_KEY</span>) and is never sent to the browser bundle. When Google Sheets is connected, every call checks monthly plan quotas and writes a row to <span className="font-mono text-xs">AIUsage</span>.
            </p>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-display text-lg font-bold text-navy-900">05. Admin login setup</h2>
            <p>
              You have two secure options once Google Sheets is connected:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Environment override (recommended):</strong> Set <span className="font-mono text-xs">ADMIN_EMAIL</span> and <span className="font-mono text-xs">ADMIN_PASSWORD</span> (8+ characters) in server Secrets, then sign in normally on the Sign In page.</li>
              <li><strong>First-run claim:</strong> If those variables are unset and no active admin exists in the <span className="font-mono text-xs">Users</span> sheet, open Sign In and use the one-time <em>Claim Admin</em> form (10+ character password). It locks automatically afterward.</li>
            </ul>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-display text-lg font-bold text-navy-900">06. Deployment instructions</h2>
            <ol className="list-decimal pl-5 space-y-1.5">
              <li>Deploy the Google Apps Script Web App first and verify <span className="font-mono text-xs">setupDatabase()</span> created all 10 tabs.</li>
              <li>Configure the environment variables listed in <span className="font-mono text-xs">.env.example</span> on your Node 22+ host (Cloud Run, Railway, Render, or VPS), including <span className="font-mono text-xs">APP_URL</span>.</li>
              <li>Run <span className="font-mono text-xs">npm run build</span> to compile the React client into <span className="font-mono text-xs">dist/</span>.</li>
              <li>Start the server with <span className="font-mono text-xs">NODE_ENV=production npm start</span> (runs <span className="font-mono text-xs">node server.ts</span> on port 3000 or <span className="font-mono text-xs">PORT</span>).</li>
            </ol>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-display text-lg font-bold text-navy-900">07. Testing checklist</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Load an example brief in <strong>Generator</strong>, run full-page AI generation, then regenerate one individual section.</li>
              <li>Test all 5 modular AI tools (Headlines, CTAs, Layout, SEO, Design).</li>
              <li>Filter the 16 templates by category, tier, and search keyword; open fullscreen preview across desktop, tablet, and mobile.</li>
              <li>In <strong>Editor</strong>, reorder sections, switch colors/fonts, pick an image, test Undo/Redo, and download the ZIP bundle.</li>
              <li>After connecting Sheets: register a user, confirm a salted <span className="font-mono text-xs">scrypt$</span> hash appears in <span className="font-mono text-xs">Users</span>, save and publish a page, visit <span className="font-mono text-xs">/p/:slug</span>, and verify a row in <span className="font-mono text-xs">Analytics</span>.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
