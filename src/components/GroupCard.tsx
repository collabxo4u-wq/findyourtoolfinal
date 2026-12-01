import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ToolGroup, ToolProduct } from '../types/store';
import { formatPkr } from '../lib/whatsapp';
import { GroupLogo } from './GroupLogo';

interface GroupCardProps {
  group: ToolGroup;
  products: ToolProduct[];
  onOpenGroup: (groupId: string) => void;
}

export const GroupCard: React.FC<GroupCardProps> = ({
  group,
  products,
  onOpenGroup,
}) => {
  const sortedByPrice = [...products].sort((a, b) => a.pricePkr - b.pricePkr);
  const lowestProduct = sortedByPrice[0];
  const count = products.length;

  return (
    <article
      onClick={() => onOpenGroup(group.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenGroup(group.id);
        }
      }}
      className="group bg-[#111114] hover:bg-[#15151A] border border-white/8 hover:border-white/16 rounded-xl p-6 flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <GroupLogo
            name={group.name}
            iconKey={group.iconKey}
            logoUrl={group.logoUrl}
            accentColor={group.accentColor}
            size="md"
          />
          <span className="text-xs text-zinc-400 font-medium whitespace-nowrap pt-1">
            {count === 1 ? '1 product' : `${count} products`}
          </span>
        </div>

        <h3 className="mt-4 font-display text-lg font-semibold text-zinc-100 group-hover:text-white transition-colors">
          {group.name}
        </h3>

        {lowestProduct ? (
          <div className="mt-2 space-y-1.5">
            <p className="text-sm font-medium text-zinc-300 line-clamp-1">
              {lowestProduct.title}
            </p>
            <p className="text-sm text-zinc-400 line-clamp-2 leading-relaxed">
              {lowestProduct.description}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-sm text-zinc-400 line-clamp-2 leading-relaxed">
            {group.tagline || 'Plans will appear here soon.'}
          </p>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-white/8 flex items-center justify-between gap-4">
        <div>
          <span className="block text-xs text-zinc-500">
            Price starts from
          </span>
          <span className="font-mono-nums text-lg font-semibold text-zinc-100">
            {lowestProduct ? formatPkr(lowestProduct.pricePkr) : 'PKR —'}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 group-hover:text-blue-300 transition-colors whitespace-nowrap shrink-0">
          View Products
          <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
};
