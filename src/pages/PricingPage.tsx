import { useState } from 'react';
import { AlertCircle, CheckCircle2, ExternalLink, Loader2 } from 'lucide-react';
import { describePaymentState, SUPPORTED_PAYMENT_PROVIDERS } from '../config/payments.ts';
import { useAuth } from '../hooks/useAuth.tsx';
import { api, ApiError } from '../services/api.ts';

interface PricingPageProps {
  navigate: (to: string) => void;
}

export function PricingPage({ navigate }: PricingPageProps) {
  const { siteSettings, status, user } = useAuth();
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<{ kind: 'info' | 'ready' | 'error'; message: string; url?: string } | null>(null);

  const handleSelectPlan = async (planId: string) => {
    setCheckoutNotice(null);
    if (planId === 'free') {
      navigate(user ? '/dashboard' : '/auth?mode=register');
      return;
    }
    setBusyPlan(planId);
    try {
      const res = await api.requestCheckout(planId);
      if (res.configured && res.checkoutUrl) {
        setCheckoutNotice({ kind: 'ready', message: res.message, url: res.checkoutUrl });
      } else {
        setCheckoutNotice({ kind: 'info', message: res.message });
      }
    } catch (err) {
      setCheckoutNotice({
        kind: 'error',
        message: err instanceof ApiError ? err.message : 'Unable to start checkout.',
      });
    } finally {
      setBusyPlan(null);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[80vh] py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-700 mb-2">Pricing plans</p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-navy-900">
            Predictable pricing with transparent quotas
          </h1>
          <p className="mt-3 text-base text-slate-600">
            {describePaymentState(Boolean(status?.paymentConfigured), status?.paymentProvider || '')}
          </p>
        </div>

        {checkoutNotice && (
          <div
            role="status"
            className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              checkoutNotice.kind === 'ready'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : checkoutNotice.kind === 'error'
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="flex items-start gap-2.5 text-sm">
              {checkoutNotice.kind === 'ready' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{checkoutNotice.message}</span>
            </div>
            {checkoutNotice.url ? (
              <a
                href={checkoutNotice.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white whitespace-nowrap"
              >
                <span>Proceed to Checkout</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/setup')}
                className="px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white whitespace-nowrap"
              >
                Configure Billing
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {siteSettings.plans.map((plan) => {
            const highlighted = plan.id === 'pro';
            const isCurrent = user?.plan === plan.id;
            return (
              <article
                key={plan.id}
                className={`p-8 rounded-xl border flex flex-col ${
                  highlighted ? 'bg-navy-900 text-white border-blue-600' : 'bg-white text-slate-900 border-slate-200'
                }`}
              >
                <p className={`text-xs ${highlighted ? 'text-blue-200' : 'text-slate-500'}`}>{plan.audience}</p>
                <h2 className="font-display text-2xl font-bold mt-1">{plan.name}</h2>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-extrabold tabular-nums">${plan.monthlyPrice}</span>
                  <span className={`text-xs ${highlighted ? 'text-slate-300' : 'text-slate-500'}`}>/ month</span>
                </div>
                <p className={`mt-3 text-sm leading-relaxed ${highlighted ? 'text-slate-300' : 'text-slate-600'}`}>
                  {plan.description}
                </p>
                <dl className={`mt-6 pt-5 border-t space-y-3 text-sm flex-1 ${highlighted ? 'border-navy-700' : 'border-slate-200'}`}>
                  <div className="flex justify-between">
                    <dt className={highlighted ? 'text-slate-300' : 'text-slate-600'}>AI generations / month</dt>
                    <dd className="font-semibold tabular-nums">{plan.aiLimit}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className={highlighted ? 'text-slate-300' : 'text-slate-600'}>Saved landing pages</dt>
                    <dd className="font-semibold tabular-nums">{plan.maxProjects}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className={highlighted ? 'text-slate-300' : 'text-slate-600'}>Premium templates</dt>
                    <dd className="font-semibold">{plan.premiumTemplates ? 'Included' : 'Not included'}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className={highlighted ? 'text-slate-300' : 'text-slate-600'}>Advanced editor & SEO</dt>
                    <dd className="font-semibold">{plan.seoTools ? 'Included' : 'Core editor'}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className={highlighted ? 'text-slate-300' : 'text-slate-600'}>Source export</dt>
                    <dd className="font-semibold">{plan.advancedExport ? 'HTML/CSS/JS + ZIP' : 'HTML export'}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  disabled={busyPlan === plan.id || isCurrent}
                  onClick={() => void handleSelectPlan(plan.id)}
                  className={`mt-7 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-md disabled:opacity-55 ${
                    highlighted ? 'brand-gradient brand-gradient-hover text-white' : 'bg-navy-900 text-white hover:bg-navy-800'
                  }`}
                >
                  {busyPlan === plan.id && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isCurrent ? 'Current Plan' : plan.id === 'free' ? 'Start Free' : `Choose ${plan.name}`}</span>
                </button>
              </article>
            );
          })}
        </div>

        {/* Configurable Payment Providers Note */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold text-navy-900">Supported payment gateway module</h2>
          <p className="text-sm text-slate-600 mt-1">
            Pageframe never marks an upgrade paid from a client button click. Configure one of the providers below using server environment variables and verify webhook events before recording completed payments in the Google Sheets Payments tab.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
            {SUPPORTED_PAYMENT_PROVIDERS.map((p) => (
              <div key={p.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <p className="font-display text-sm font-bold text-navy-900">{p.name}</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{p.docsNote}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
