import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  MessageCircle,
} from 'lucide-react';
import { AppView, StoreSettings, ToolGroup, ToolProduct } from '../types/store';
import {
  buildWhatsAppOrderText,
  buildWhatsAppUrl,
  copyTextToClipboard,
  formatPkr,
} from '../lib/whatsapp';
import { GroupLogo } from './GroupLogo';

interface ProductDetailViewProps {
  product: ToolProduct;
  group: ToolGroup;
  settings: StoreSettings;
  onNavigate: (view: AppView) => void;
  onNotify: (message: string) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  group,
  settings,
  onNavigate,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);

  const orderText = buildWhatsAppOrderText(product, group, settings);
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, orderText);

  const handleBuyNow = async () => {
    await copyTextToClipboard(orderText);
    onNotify('Product details copied — opening WhatsApp');
  };

  const handleCopyOnly = async () => {
    const ok = await copyTextToClipboard(orderText);
    if (ok) {
      setCopied(true);
      onNotify('Full product details copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-zinc-400"
        >
          <button
            type="button"
            onClick={() => onNavigate({ type: 'home' })}
            className="hover:text-zinc-100 transition-colors cursor-pointer"
          >
            Find Your Tool
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <button
            type="button"
            onClick={() => onNavigate({ type: 'group', groupId: group.id })}
            className="hover:text-zinc-100 transition-colors cursor-pointer"
          >
            {group.name}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="text-zinc-100 font-medium truncate max-w-[240px] sm:max-w-md">
            {product.title}
          </span>
        </nav>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'group', groupId: group.id })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to {group.name}
        </button>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Logo, Title, Full Description */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigate({ type: 'group', groupId: group.id })}
              className="inline-flex items-center gap-3 group cursor-pointer"
            >
              <GroupLogo
                name={group.name}
                iconKey={group.iconKey}
                logoUrl={group.logoUrl}
                accentColor={group.accentColor}
                size="md"
              />
              <span className="text-sm font-semibold text-zinc-300 group-hover:text-white transition-colors">
                {group.name}
              </span>
            </button>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-zinc-100 tracking-tight [text-wrap:balance]">
              {product.title}
            </h1>
          </div>

          <div className="bg-[#111114] border border-white/8 rounded-xl p-6 sm:p-7 space-y-6">
            <div className="space-y-2.5">
              <h2 className="font-display text-sm font-semibold text-zinc-200">
                Description
              </h2>
              <p className="text-sm sm:text-[15px] text-zinc-300 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>

            {product.highlights && product.highlights.length > 0 && (
              <div className="pt-6 border-t border-white/8 space-y-3">
                <h2 className="font-display text-sm font-semibold text-zinc-200">
                  Highlights
                </h2>
                <ul className="space-y-2.5">
                  {product.highlights.map((item, idx) => (
                    <li
                      key={`${idx}-${item}`}
                      className="flex items-start gap-2.5 text-sm text-zinc-300"
                    >
                      <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: PKR Price + Buy Now on WhatsApp */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-[#111114] border border-white/10 rounded-xl p-6 sm:p-7 space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-medium text-zinc-400">Price</span>
            <div className="font-mono-nums text-3xl font-bold text-zinc-100">
              {formatPkr(product.pricePkr)}
            </div>
          </div>

          {product.planLabel && (
            <div className="bg-[#09090B] border border-white/10 rounded-lg px-4 py-3 flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-zinc-200">
                {product.planLabel}
              </span>
              <span className="font-mono-nums text-sm font-semibold text-zinc-200 whitespace-nowrap">
                {formatPkr(product.pricePkr)}
              </span>
            </div>
          )}

          <div className="space-y-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleBuyNow}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              Buy Now
            </a>

            <button
              type="button"
              onClick={handleCopyOnly}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-white/12 bg-transparent hover:bg-white/5 text-zinc-300 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  Copied Details
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" />
                  Copy Product Text
                </>
              )}
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
};
