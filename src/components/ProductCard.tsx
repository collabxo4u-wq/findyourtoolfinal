import React from 'react';
import { MessageCircle } from 'lucide-react';
import { StoreSettings, ToolGroup, ToolProduct } from '../types/store';
import {
  buildWhatsAppOrderText,
  buildWhatsAppUrl,
  copyTextToClipboard,
  formatPkr,
} from '../lib/whatsapp';
import { GroupLogo } from './GroupLogo';

interface ProductCardProps {
  product: ToolProduct;
  group?: ToolGroup;
  settings: StoreSettings;
  onViewDetails: (groupId: string, productId: string) => void;
  onNotify: (message: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  group,
  settings,
  onViewDetails,
  onNotify,
}) => {
  const orderText = buildWhatsAppOrderText(product, group, settings);
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, orderText);

  const handleBuyClick = async () => {
    await copyTextToClipboard(orderText);
    onNotify('Product details copied — opening WhatsApp');
  };

  return (
    <article className="bg-[#111114] border border-white/8 hover:border-white/16 rounded-xl p-6 flex flex-col justify-between transition-all duration-150">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <GroupLogo
              name={group?.name || 'Tool'}
              iconKey={group?.iconKey || 'tool'}
              logoUrl={group?.logoUrl}
              accentColor={group?.accentColor}
              size="sm"
            />
            <span className="text-xs font-medium text-zinc-400 truncate">
              {group?.name || 'Tool'}
            </span>
          </div>
          {product.planLabel && (
            <span className="text-xs text-zinc-500 whitespace-nowrap shrink-0">
              {product.planLabel}
            </span>
          )}
        </div>

        <h3 className="mt-4 font-display text-base font-semibold text-zinc-100 leading-snug">
          {product.title}
        </h3>

        <p className="mt-2 text-sm text-zinc-400 line-clamp-3 leading-relaxed">
          {product.description}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-white/8 space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xs text-zinc-500">Price</span>
          <span className="font-mono-nums text-xl font-semibold text-zinc-100">
            {formatPkr(product.pricePkr)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onViewDetails(product.groupId, product.id)}
            className="px-3.5 py-2.5 text-sm font-medium rounded-lg border border-white/12 bg-transparent hover:bg-white/5 text-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Details
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleBuyClick}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            Buy Now
          </a>
        </div>
      </div>
    </article>
  );
};
