import { useState } from 'react';
import type { AssignmentArtworkVariant } from '../types/portfolio';

interface ArtworkCanvasProps {
  variant: AssignmentArtworkVariant;
  imageUrl?: string;
  imageAlt: string;
  index: string;
  title: string;
  className?: string;
}

export function ArtworkCanvas({
  variant,
  imageUrl,
  imageAlt,
  index,
  title,
  className = '',
}: ArtworkCanvasProps) {
  const [imageError, setImageError] = useState(false);

  if (variant === 'photo' && imageUrl && !imageError) {
    return (
      <img
        src={imageUrl}
        alt={imageAlt}
        referrerPolicy="no-referrer"
        onError={() => setImageError(true)}
        className={`h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] ${className}`}
      />
    );
  }

  if (variant === 'citation-grid') {
    return (
      <div
        role="img"
        aria-label={imageAlt}
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#F1F5F9] p-6 ${className}`}
      >
        <svg
          viewBox="0 0 400 260"
          className="h-full w-full"
          aria-hidden="true"
        >
          <rect x="0" y="0" width="400" height="260" fill="#F1F5F9" />
          <g stroke="#CBD5E1" strokeWidth="1">
            <line x1="36" y1="0" x2="36" y2="260" />
            <line x1="200" y1="0" x2="200" y2="260" />
            <line x1="364" y1="0" x2="364" y2="260" />
            <line x1="0" y1="42" x2="400" y2="42" />
            <line x1="0" y1="218" x2="400" y2="218" />
          </g>
          <rect x="64" y="54" width="164" height="156" rx="4" fill="#FFFFFF" stroke="#CBD5E1" />
          <rect x="82" y="76" width="90" height="10" rx="2" fill="#111315" />
          <rect x="82" y="96" width="128" height="4" rx="1" fill="#94A3B8" />
          <rect x="82" y="108" width="116" height="4" rx="1" fill="#CBD5E1" />
          <rect x="82" y="120" width="122" height="4" rx="1" fill="#CBD5E1" />
          <rect x="82" y="140" width="128" height="1" fill="#E2E8F0" />
          <rect x="82" y="152" width="48" height="6" rx="1" fill="#1D4ED8" />
          <rect x="82" y="166" width="112" height="4" rx="1" fill="#94A3B8" />
          <rect x="82" y="178" width="98" height="4" rx="1" fill="#CBD5E1" />
          <rect x="82" y="190" width="118" height="4" rx="1" fill="#CBD5E1" />

          <rect x="248" y="84" width="96" height="96" rx="4" fill="#1D4ED8" />
          <rect x="266" y="106" width="60" height="5" rx="1" fill="#FFFFFF" />
          <rect x="266" y="120" width="44" height="4" rx="1" fill="#BFDBFE" />
          <rect x="266" y="138" width="60" height="1" fill="#60A5FA" />
          <text
            x="266"
            y="162"
            fill="#FFFFFF"
            fontFamily="JetBrains Mono, monospace"
            fontSize="14"
            fontWeight="500"
          >
            APA 7th
          </text>
        </svg>
      </div>
    );
  }

  if (variant === 'security-grid') {
    return (
      <div
        role="img"
        aria-label={imageAlt}
        className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#111315] p-6 ${className}`}
      >
        <svg viewBox="0 0 400 260" className="h-full w-full" aria-hidden="true">
          <rect x="0" y="0" width="400" height="260" fill="#111315" />
          <g stroke="#27272A" strokeWidth="1">
            <line x1="0" y1="65" x2="400" y2="65" />
            <line x1="0" y1="130" x2="400" y2="130" />
            <line x1="0" y1="195" x2="400" y2="195" />
            <line x1="100" y1="0" x2="100" y2="260" />
            <line x1="200" y1="0" x2="200" y2="260" />
            <line x1="300" y1="0" x2="300" y2="260" />
          </g>
          <circle cx="200" cy="130" r="82" fill="none" stroke="#3F3F46" strokeWidth="1.5" />
          <circle cx="200" cy="130" r="56" fill="none" stroke="#1D4ED8" strokeWidth="2" />
          <path
            d="M200 84 L234 99 V131 C234 155 219 173 200 181 C181 173 166 155 166 131 V99 L200 84Z"
            fill="#1D4ED8"
            fillOpacity="0.18"
            stroke="#60A5FA"
            strokeWidth="2"
          />
          <rect x="190" y="126" width="20" height="16" rx="2" fill="#FFFFFF" />
          <path
            d="M194 126 V120 C194 116.5 196.7 114 200 114 C203.3 114 206 116.5 206 120 V126"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
          />
          <text
            x="32"
            y="236"
            fill="#A1A1AA"
            fontFamily="JetBrains Mono, monospace"
            fontSize="12"
          >
            2FA · 3-2-1 BACKUP
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={imageAlt}
      className={`flex h-full w-full flex-col justify-between bg-[#EFF4FF] p-6 text-[#111315] ${className}`}
    >
      <span className="font-mono-tabular text-xs font-medium text-[#1D4ED8]">
        Bài tập {index}
      </span>
      <p className="font-display text-lg font-semibold leading-snug text-[#111315] line-clamp-3">
        {title}
      </p>
      <div className="h-px w-12 bg-[#1D4ED8]" aria-hidden="true" />
    </div>
  );
}
