import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, Search } from 'lucide-react';
import { AppView, StoreSettings, ToolGroup, ToolProduct } from '../types/store';
import { formatPkr } from '../lib/whatsapp';
import { GroupLogo } from './GroupLogo';
import { ProductCard } from './ProductCard';

interface GroupDetailViewProps {
  group: ToolGroup;
  products: ToolProduct[];
  settings: StoreSettings;
  onNavigate: (view: AppView) => void;
  onNotify: (message: string) => void;
}

export const GroupDetailView: React.FC<GroupDetailViewProps> = ({
  group,
  products,
  settings,
  onNavigate,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>(
    'default'
  );

  const lowestPrice = useMemo(() => {
    if (products.length === 0) return null;
    return Math.min(...products.map((p) => p.pricePkr));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.planLabel.toLowerCase().includes(q)
    );

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.pricePkr - b.pricePkr);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.pricePkr - a.pricePkr);
    } else {
      list = [...list].sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return list;
  }, [products, searchQuery, sortBy]);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-zinc-400"
        >
          <button
            type="button"
            onClick={() => onNavigate({ type: 'home' })}
            className="hover:text-zinc-100 transition-colors cursor-pointer"
          >
            Find Your Tool
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="text-zinc-100 font-medium">{group.name}</span>
        </nav>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'home' })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Tools
        </button>
      </div>

      {/* Category Header */}
      <div className="bg-[#111114] border border-white/8 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-5">
          <GroupLogo
            name={group.name}
            iconKey={group.iconKey}
            logoUrl={group.logoUrl}
            accentColor={group.accentColor}
            size="lg"
          />
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
              {group.name}
            </h1>
            {group.tagline && (
              <p className="mt-1.5 text-sm text-zinc-400 max-w-2xl leading-relaxed">
                {group.tagline}
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span>
                {products.length === 1
                  ? '1 product'
                  : `${products.length} products`}
              </span>
              {lowestPrice !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-nums text-zinc-200 font-medium">
                    Price starts from {formatPkr(lowestPrice)}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${group.name}...`}
              aria-label={`Search plans in ${group.name}`}
              className="w-full sm:w-52 bg-[#09090B] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as 'default' | 'price-asc' | 'price-desc'
              )
            }
            aria-label="Sort products"
            className="bg-[#09090B] border border-white/10 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="default">Featured Order</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              group={group}
              settings={settings}
              onViewDetails={(gId, pId) =>
                onNavigate({ type: 'product', groupId: gId, productId: pId })
              }
              onNotify={onNotify}
            />
          ))}
        </div>
      ) : (
        <div className="bg-[#111114] border border-white/8 rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-medium text-zinc-200">
            No matching products found in {group.name}
          </p>
          <p className="text-sm text-zinc-400">
            Try clearing your search query to see all products.
          </p>
        </div>
      )}
    </section>
  );
};
