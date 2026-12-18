import { AlertCircle, ArrowRight } from 'lucide-react';

interface SetupBannerProps {
  title?: string;
  description?: string;
  onOpenSetup: () => void;
}

export function SetupBanner({
  title = 'Google Sheets backend not connected',
  description = 'Configure GOOGLE_APPS_SCRIPT_URL and GOOGLE_APPS_SCRIPT_SECRET on the server to enable accounts, cloud-saved drafts, dashboard records, enquiries, and real published URLs.',
  onOpenSetup,
}: SetupBannerProps) {
  return (
    <div
      role="status"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-lg border border-amber-200 bg-amber-50 text-amber-950"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-sm text-amber-900/90 mt-0.5 max-w-2xl">{description}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onOpenSetup}
        className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0"
      >
        <span>Open Setup Guide</span>
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
