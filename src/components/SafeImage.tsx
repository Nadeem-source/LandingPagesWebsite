import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { safeImageUrl } from '../utils/sanitize.ts';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  eager?: boolean;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', eager = false, fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const cleanSrc = safeImageUrl(src);

  if (!cleanSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-slate-900 text-slate-300 border border-slate-800 ${className}`}
      >
        <ImageOff className="w-5 h-5 text-slate-400" aria-hidden="true" />
        <span className="text-xs font-medium px-3 text-center truncate max-w-full">
          {fallbackLabel || alt || 'Visual unavailable'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={cleanSrc}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
