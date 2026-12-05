/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { CheckCircle2, Search } from 'lucide-react';
import {
  AppView,
  StoreSettings,
  ToolGroup,
  ToolProduct,
} from './types/store';
import { db, handleFirestoreError, OperationType } from './lib/firebase';
import { BACKEND_WHATSAPP_NUMBER } from './lib/whatsapp';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { GroupCard } from './components/GroupCard';
import { GroupLogo } from './components/GroupLogo';
import { ProductCard } from './components/ProductCard';
import { GroupDetailView } from './components/GroupDetailView';
import { ProductDetailView } from './components/ProductDetailView';

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'Find Your Tool',
  logoUrl: '',
  whatsappNumber: BACKEND_WHATSAPP_NUMBER,
  heroHeadline: 'Find Your Tool',
  heroSubtitle: '',
  whatsappGreeting: 'Hello! I want to buy this tool from Find Your Tool:',
};

function StoreApp() {
  const [view, setView] = useState<AppView>({ type: 'home' });
  const [groups, setGroups] = useState<ToolGroup[]>([]);
  const [products, setProducts] = useState<ToolProduct[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [selectedGroupFilterId, setSelectedGroupFilterId] =
    useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const navigate = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isRecordHidden = (data: Record<string, unknown>): boolean => {
    if (data.isHidden === true || data.hidden === true) return true;
    if (data.isVisible === false || data.visible === false) return true;
    if (data.isActive === false || data.active === false) return true;
    if (data.isPublished === false || data.published === false) return true;
    if (typeof data.status === 'string') {
      const s = data.status.trim().toLowerCase();
      if (
        ['hidden', 'draft', 'inactive', 'disabled', 'archived', 'hide'].includes(
          s
        )
      ) {
        return true;
      }
    }
    return false;
  };

  // Real-time Firestore listeners
  useEffect(() => {
    const unsubGroups = onSnapshot(
      collection(db, 'groups'),
      (snapshot) => {
        const list: ToolGroup[] = snapshot.docs
          .filter((d) => !isRecordHidden(d.data()))
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name || ''),
              slug: String(data.slug || d.id),
              tagline: String(data.tagline || ''),
              iconKey: String(data.iconKey || 'tool'),
              logoUrl: String(data.logoUrl || ''),
              accentColor: String(data.accentColor || '#3B82F6'),
              sortOrder: Number(data.sortOrder ?? 0),
            };
          })
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setGroups(list);
        setLoadingCatalog(false);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'groups')
    );

    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snapshot) => {
        const list: ToolProduct[] = snapshot.docs
          .filter((d) => !isRecordHidden(d.data()))
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              groupId: String(data.groupId || ''),
              title: String(data.title || ''),
              planLabel: String(data.planLabel || ''),
              pricePkr: Number(data.pricePkr ?? 0),
              description: String(data.description || ''),
              highlights: Array.isArray(data.highlights)
                ? data.highlights.map((h) => String(h))
                : [],
              deliveryNote: String(data.deliveryNote || ''),
              sortOrder: Number(data.sortOrder ?? 0),
            };
          })
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setProducts(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'products')
    );

    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'store'),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setSettings({
            storeName: String(data.storeName || DEFAULT_SETTINGS.storeName),
            logoUrl: String(data.logoUrl || ''),
            whatsappNumber: String(
              data.whatsappNumber || BACKEND_WHATSAPP_NUMBER
            ),
            heroHeadline: String(
              data.heroHeadline || DEFAULT_SETTINGS.heroHeadline
            ),
            heroSubtitle: String(data.heroSubtitle || ''),
            whatsappGreeting: String(
              data.whatsappGreeting ?? DEFAULT_SETTINGS.whatsappGreeting
            ),
          });
        }
      },
      (error) =>
        handleFirestoreError(error, OperationType.GET, 'settings/store')
    );

    return () => {
      unsubGroups();
      unsubProducts();
      unsubSettings();
    };
  }, []);

  // Sync browser tab title & custom favicon
  useEffect(() => {
    const baseName = settings.storeName || 'Find Your Tool';
    document.title =
      baseName === 'Find Your Tool'
        ? 'Find Your Tool – Paid AI & Creative Tools in PKR'
        : baseName;
    if (settings.logoUrl && settings.logoUrl.trim() !== '') {
      let link = document.querySelector<HTMLLinkElement>(
        "link[rel='icon'][data-custom='true']"
      );
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        link.setAttribute('data-custom', 'true');
        document.head.prepend(link);
      }
      link.href = settings.logoUrl.trim();
    }
  }, [settings.logoUrl, settings.storeName]);

  // Reset selected group tab if that group was deleted in the backend
  useEffect(() => {
    if (
      selectedGroupFilterId !== 'all' &&
      !groups.some((g) => g.id === selectedGroupFilterId)
    ) {
      setSelectedGroupFilterId('all');
    }
  }, [groups, selectedGroupFilterId]);

  const groupMap = useMemo(() => {
    const map = new Map<string, ToolGroup>();
    for (const g of groups) {
      map.set(g.id, g);
    }
    return map;
  }, [groups]);

  const productsByGroup = useMemo(() => {
    const map = new Map<string, ToolProduct[]>();
    for (const p of products) {
      const arr = map.get(p.groupId) || [];
      arr.push(p);
      map.set(p.groupId, arr);
    }
    return map;
  }, [products]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return groups.filter((g) => {
      if (!q) return true;
      if (
        g.name.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q)
      ) {
        return true;
      }
      const childProducts = productsByGroup.get(g.id) || [];
      return childProducts.some(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    });
  }, [groups, searchQuery, productsByGroup]);

  const selectedFilterGroup =
    selectedGroupFilterId !== 'all'
      ? groupMap.get(selectedGroupFilterId)
      : undefined;

  const selectedFilterProducts = useMemo(() => {
    if (!selectedFilterGroup) return [];
    const q = searchQuery.trim().toLowerCase();
    const list = productsByGroup.get(selectedFilterGroup.id) || [];
    if (!q) return list;
    return list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.planLabel.toLowerCase().includes(q)
    );
  }, [selectedFilterGroup, productsByGroup, searchQuery]);

  const activeGroup =
    view.type === 'group' || view.type === 'product'
      ? groupMap.get(view.groupId)
      : undefined;

  const activeProduct =
    view.type === 'product'
      ? products.find((p) => p.id === view.productId)
      : undefined;

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 flex flex-col">
      <Header settings={settings} onNavigate={navigate} />

      <main className="flex-1">
        {view.type === 'home' && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-16 space-y-6">
            {/* Top Title + Search Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
                {settings.storeName || 'Find Your Tool'}
              </h1>

              <div className="relative w-full sm:w-72 shrink-0">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tools..."
                  aria-label="Search tools"
                  className="w-full bg-[#111114] border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Groups Filter Strip Directly Above the Horizontal Line */}
            <div className="border-b border-white/8 pb-4">
              <div
                role="tablist"
                aria-label="Tools"
                className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedGroupFilterId === 'all'}
                  onClick={() => setSelectedGroupFilterId('all')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedGroupFilterId === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-[#111114] border border-white/10 text-zinc-300 hover:text-white hover:border-white/20'
                  }`}
                >
                  All
                </button>

                {groups.map((grp) => (
                  <button
                    key={grp.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedGroupFilterId === grp.id}
                    onClick={() => setSelectedGroupFilterId(grp.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedGroupFilterId === grp.id
                        ? 'bg-blue-600 text-white border border-blue-500'
                        : 'bg-[#111114] border border-white/10 text-zinc-300 hover:text-white hover:border-white/20'
                    }`}
                  >
                    <GroupLogo
                      name={grp.name}
                      iconKey={grp.iconKey}
                      logoUrl={grp.logoUrl}
                      accentColor={grp.accentColor}
                      size="xs"
                    />
                    <span>{grp.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Content Below the Line: All Groups OR Selected Group's Products */}
            {loadingCatalog ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-52 rounded-xl bg-[#111114] border border-white/8 animate-pulse"
                  />
                ))}
              </div>
            ) : selectedFilterGroup ? (
              selectedFilterProducts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                  {selectedFilterProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      group={selectedFilterGroup}
                      settings={settings}
                      onViewDetails={(gId, pId) =>
                        navigate({ type: 'product', groupId: gId, productId: pId })
                      }
                      onNotify={notify}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-[#111114] border border-white/8 rounded-xl p-12 text-center space-y-2 mt-2">
                  <p className="text-base font-medium text-zinc-200">
                    No matching products found in {selectedFilterGroup.name}
                  </p>
                  <p className="text-sm text-zinc-400">
                    {searchQuery
                      ? 'Try clearing your search query or select "All".'
                      : 'Products added to this tool from your backend will appear here.'}
                  </p>
                </div>
              )
            ) : filteredTools.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                {filteredTools.map((group) => (
                  <GroupCard
                    key={group.id}
                    group={group}
                    products={productsByGroup.get(group.id) || []}
                    onOpenGroup={(groupId) =>
                      navigate({ type: 'group', groupId })
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="bg-[#111114] border border-white/8 rounded-xl p-12 text-center space-y-2 mt-2">
                <p className="text-base font-medium text-zinc-200">
                  {searchQuery
                    ? 'No matching tools found'
                    : 'No tools added yet'}
                </p>
                <p className="text-sm text-zinc-400">
                  {searchQuery
                    ? 'Try clearing your search query.'
                    : 'Tools published from your backend will appear here automatically.'}
                </p>
              </div>
            )}
          </section>
        )}

        {view.type === 'group' && activeGroup && (
          <GroupDetailView
            group={activeGroup}
            products={productsByGroup.get(activeGroup.id) || []}
            settings={settings}
            onNavigate={navigate}
            onNotify={notify}
          />
        )}

        {view.type === 'group' && !activeGroup && !loadingCatalog && (
          <section className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
            <h1 className="font-display text-2xl font-bold text-zinc-100">
              Tool not found
            </h1>
            <button
              type="button"
              onClick={() => navigate({ type: 'home' })}
              className="px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium cursor-pointer"
            >
              Return Home
            </button>
          </section>
        )}

        {view.type === 'product' && activeGroup && activeProduct && (
          <ProductDetailView
            product={activeProduct}
            group={activeGroup}
            settings={settings}
            onNavigate={navigate}
            onNotify={notify}
          />
        )}

        {view.type === 'product' &&
          (!activeGroup || !activeProduct) &&
          !loadingCatalog && (
            <section className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
              <h1 className="font-display text-2xl font-bold text-zinc-100">
                Product not found
              </h1>
              <button
                type="button"
                onClick={() => navigate({ type: 'home' })}
                className="px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium cursor-pointer"
              >
                Return Home
              </button>
            </section>
          )}
      </main>

      <footer className="border-t border-white/8 bg-[#09090B]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-between gap-4 text-xs text-zinc-500">
          <span>{settings.storeName || 'Find Your Tool'} · All prices in PKR</span>
          <a
            href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '') || BACKEND_WHATSAPP_NUMBER}`}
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
      </footer>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#18181B] border border-white/15 rounded-lg px-4 py-3 shadow-lg flex items-center gap-2.5 text-sm text-zinc-100"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreApp />
    </ErrorBoundary>
  );
}
