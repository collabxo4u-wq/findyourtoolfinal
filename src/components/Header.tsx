import React, { useState } from 'react';
import { AppView, StoreSettings } from '../types/store';
import { buildWhatsAppUrl } from '../lib/whatsapp';

interface HeaderProps {
  settings: StoreSettings;
  onNavigate: (view: AppView) => void;
}

export const BrandLogoMark: React.FC<{
  logoUrl?: string;
  storeName?: string;
}> = ({ logoUrl, storeName }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (logoUrl && logoUrl.trim() !== '' && !imgFailed) {
    return (
      <span className="w-8 h-8 rounded-lg overflow-hidden bg-zinc-900 border border-white/15 flex items-center justify-center shrink-0">
        <img
          src={logoUrl}
          alt={`${storeName || 'Find Your Tool'} logo`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      className="w-8 h-8 rounded-lg bg-blue-600/15 border border-blue-500/35 flex items-center justify-center shrink-0 text-blue-400"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-4 h-4"
      >
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <path d="M17.5 14v7" />
        <path d="M14 17.5h7" />
      </svg>
    </span>
  );
};

export const Header: React.FC<HeaderProps> = ({ settings, onNavigate }) => {
  const directWhatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.storeName || 'Find Your Tool'}, I would like to inquire about a tool.`
  );

  return (
    <header className="sticky top-0 z-40 bg-[#09090B]/90 backdrop-blur-md border-b border-white/8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate({ type: 'home' })}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-zinc-100 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandLogoMark
            logoUrl={settings.logoUrl}
            storeName={settings.storeName}
          />
          <span>{settings.storeName || 'Find Your Tool'}</span>
        </button>

        <a
          href={directWhatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#111114] border border-white/10 text-xs font-semibold text-zinc-100 hover:border-emerald-500/40 hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-4 h-4 text-emerald-400 shrink-0"
            aria-hidden="true"
          >
            <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.391c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-1.984 1.422-.5.078-1.156.109-1.859-.109-.438-.141-.984-.328-1.703-.641-2.984-1.297-4.938-4.313-5.094-4.516-.141-.203-1.219-1.625-1.219-3.094s.766-2.188 1.047-2.484c.266-.297.594-.375.797-.375h.578c.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.094.203-.156.328-.313.5-.156.172-.328.391-.469.516-.156.156-.328.328-.141.641.188.313.844 1.391 1.813 2.25 1.25 1.109 2.297 1.453 2.609 1.609.313.156.5.125.688-.078.188-.203.797-.922 1.016-1.234.203-.313.422-.266.703-.156.281.094 1.797.844 2.109 1s.516.234.594.359c.078.141.078.797-.172 1.5z" />
          </svg>
          WhatsApp
        </a>
      </div>
    </header>
  );
};
