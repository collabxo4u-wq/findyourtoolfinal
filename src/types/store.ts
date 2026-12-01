export interface ToolGroup {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  iconKey: string;
  logoUrl: string;
  accentColor: string;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ToolProduct {
  id: string;
  groupId: string;
  title: string;
  planLabel: string;
  pricePkr: number;
  description: string;
  highlights: string[];
  deliveryNote: string;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreSettings {
  storeName: string;
  whatsappNumber: string;
  heroHeadline: string;
  heroSubtitle: string;
  whatsappGreeting: string;
  updatedAt?: unknown;
}

export type AppView =
  | { type: 'home' }
  | { type: 'group'; groupId: string }
  | { type: 'product'; groupId: string; productId: string };
