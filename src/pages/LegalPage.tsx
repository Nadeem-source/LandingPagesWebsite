interface LegalPageProps {
  kind: 'privacy' | 'terms';
}

export function LegalPage({ kind }: LegalPageProps) {
  const isPrivacy = kind === 'privacy';
  return (
    <div className="bg-white py-16 px-4 sm:px-6">
      <article className="max-w-3xl mx-auto space-y-6 text-sm text-slate-700 leading-relaxed">
        <header className="pb-6 border-b border-slate-200">
          <p className="text-xs font-semibold text-blue-700 mb-2">Legal</p>
          <h1 className="font-display text-3xl font-extrabold text-navy-900">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">Effective date: December 2026</p>
        </header>

        {isPrivacy ? (
          <>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-navy-900">1. Data stored by this deployment</h2>
              <p>
                Pageframe is a self-hosted workspace powered by a Google Sheets spreadsheet configured by the site operator. When connected, account profiles, salted scrypt password hashes, saved landing page JSON documents, enquiries, and AI usage logs are recorded inside the operator&apos;s designated spreadsheet.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-navy-900">2. Local browser drafts</h2>
              <p>
                Unsaved edits inside the Live Editor are cached in your browser&apos;s local storage so work is not lost between clicks. Authentication session tokens are held strictly in memory and are cleared when the tab reloads or you sign out.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-navy-900">3. AI processing</h2>
              <p>
                Brief fields submitted to the AI Generator are forwarded by the application server to the configured Gemini API with server-side storage disabled. API keys are never transmitted to or stored in your browser.
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-navy-900">1. Ownership of generated output</h2>
              <p>
                You retain ownership of the landing page copy, exported HTML, CSS, JavaScript, and configuration JSON you create and export using Pageframe, subject to the terms of any underlying media assets you supply.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-navy-900">2. Acceptable use & accuracy</h2>
              <p>
                AI-generated copy and testimonial drafts are starting points. Before publishing a landing page to real visitors, you are responsible for replacing placeholder claims, metrics, and customer quotes with verified, accurate information.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-navy-900">3. Billing & publishing</h2>
              <p>
                Published URLs require a configured Google Sheets backend and server hosting environment. Paid plan upgrades require a verified external payment gateway configured by the operator.
              </p>
            </section>
          </>
        )}
      </article>
    </div>
  );
}
