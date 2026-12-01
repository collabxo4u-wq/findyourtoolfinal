/**
 * Security Rule Validation Test Spec for Find Your Tool
 * Verifies the "Dirty Dozen" adversarial payloads against firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Group Creation',
    collection: 'groups/fake-group',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Non-Admin Signed-In Product Injection',
    collection: 'products/fake-prod',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Admin Email Spoof',
    collection: 'groups/spoof-group',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Ghost Field Shadow Write on Group',
    collection: 'groups/shadow-group',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { isFeaturedOfficial: true },
  },
  {
    id: 5,
    name: 'Ghost Field Shadow Write on Product Update',
    collection: 'products/prod-1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { extraHack: 1 },
  },
  {
    id: 6,
    name: 'Orphaned Product Creation',
    collection: 'products/orphan-1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { groupId: 'non-existent-group' },
  },
  {
    id: 7,
    name: 'ID Poisoning Attack',
    collection: 'groups/bad$id!',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Negative or Zero PKR Price',
    collection: 'products/bad-price',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { pricePkr: -50 },
  },
  {
    id: 9,
    name: 'Array Bomb on Highlights',
    collection: 'products/bomb-highlights',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { highlightsCount: 25 },
  },
  {
    id: 10,
    name: 'Non-String Highlight Element',
    collection: 'products/bad-highlight-type',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { highlights: [12345] },
  },
  {
    id: 11,
    name: 'Client-Forged Timestamp',
    collection: 'products/forged-time',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Self-Promotion to Admin',
    collection: 'admins/attacker-uid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
];
