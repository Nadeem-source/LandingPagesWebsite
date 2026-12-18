import { useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.tsx';
import { api, ApiError } from '../services/api.ts';
import { isValidEmail } from '../utils/sanitize.ts';
import { SetupBanner } from '../components/SetupBanner.tsx';

interface ContactPageProps {
  navigate: (to: string) => void;
}

export function ContactPage({ navigate }: ContactPageProps) {
  const { status, siteSettings } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [subject, setSubject] = useState('General enquiry');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setResult(null);
    if (!name.trim() || !isValidEmail(email) || !message.trim()) {
      setResult({ kind: 'error', text: 'Please enter your name, a valid email address, and a message.' });
      return;
    }
    setLoading(true);
    try {
      const res = await api.submitEnquiry({
        type: subject === 'Plan upgrade request' ? 'upgrade_request' : 'contact',
        name: name.trim(),
        email: email.trim(),
        company: company.trim(),
        subject,
        message: message.trim(),
      });
      setName('');
      setEmail('');
      setCompany('');
      setMessage('');
      setResult({ kind: 'success', text: res.message });
    } catch (err) {
      setResult({
        kind: 'error',
        text: err instanceof ApiError ? err.message : 'Unable to send enquiry.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[80vh] py-14 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <p className="text-sm font-semibold text-blue-700 mb-2">Contact</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900">
            Send an enquiry
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Messages are written directly to the Google Sheets Enquiries sheet and visible inside the Admin Console. Direct email: {siteSettings.support_email || 'support@pageframe.example'}.
          </p>
        </div>

        {status && !status.sheetsConfigured && (
          <SetupBanner
            title="Enquiry storage requires Google Sheets"
            description="Connect GOOGLE_APPS_SCRIPT_URL so contact submissions are stored instead of returning an error."
            onOpenSetup={() => navigate('/setup')}
          />
        )}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="c-name" className="block text-xs font-semibold text-slate-700 mb-1">Full name *</label>
              <input id="c-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md" />
            </div>
            <div>
              <label htmlFor="c-email" className="block text-xs font-semibold text-slate-700 mb-1">Email address *</label>
              <input id="c-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="c-company" className="block text-xs font-semibold text-slate-700 mb-1">Company</label>
              <input id="c-company" type="text" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md" />
            </div>
            <div>
              <label htmlFor="c-subject" className="block text-xs font-semibold text-slate-700 mb-1">Topic</label>
              <select id="c-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white">
                <option value="General enquiry">General enquiry</option>
                <option value="Plan upgrade request">Plan upgrade request</option>
                <option value="Agency licensing">Agency licensing</option>
                <option value="Technical support">Technical support</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="c-msg" className="block text-xs font-semibold text-slate-700 mb-1">Message *</label>
            <textarea id="c-msg" rows={5} required value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md" />
          </div>

          {result && (
            <div
              role={result.kind === 'error' ? 'alert' : 'status'}
              className={`flex items-start gap-2 p-3 rounded-md border text-xs ${
                result.kind === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {result.kind === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />}
              <span>{result.text}</span>
            </div>
          )}

          <button type="submit" disabled={loading} className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md brand-gradient text-white disabled:opacity-50">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Submit Enquiry</span>
          </button>
        </form>
      </div>
    </div>
  );
}
