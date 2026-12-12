/**
 * Security Rule Verification Harness for Wasla (وصلة)
 * Verifies the "Dirty Dozen" adversarial payloads against DRAFT_firestore.rules / firestore.rules.
 */

export interface DirtyDozenCase {
  id: string;
  description: string;
  collection: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    description: 'Identity spoofing: create profile under another UID',
    collection: 'profiles/victim_uid',
    operation: 'create',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: { ownerId: 'attacker_uid', handle: 'attacker' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    description: 'Owner field hijack on profile creation',
    collection: 'profiles/attacker_uid',
    operation: 'create',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: { ownerId: 'victim_uid', handle: 'attacker' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    description: 'Shadow/ghost field injection (isVerified: true)',
    collection: 'profiles/attacker_uid',
    operation: 'create',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: { ownerId: 'attacker_uid', handle: 'attacker', isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    description: 'Unverified email bypass attempt',
    collection: 'profiles/attacker_uid',
    operation: 'create',
    auth: { uid: 'attacker_uid', email_verified: false },
    payload: { ownerId: 'attacker_uid', handle: 'attacker' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    description: 'Handle hijack: delete another user handle reservation',
    collection: 'handles/victim-handle',
    operation: 'delete',
    auth: { uid: 'attacker_uid', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    description: 'Handle format poisoning with uppercase and punctuation',
    collection: 'handles/BAD_HANDLE!',
    operation: 'create',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: { handle: 'BAD_HANDLE!', ownerId: 'attacker_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    description: 'Orphaned link creation without parent profile',
    collection: 'profiles/missing_uid/links/link1',
    operation: 'create',
    auth: { uid: 'missing_uid', email_verified: true },
    payload: { ownerId: 'missing_uid', title: 'Test', url: 'https://example.com' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    description: 'XSS javascript: URL scheme injection in link',
    collection: 'profiles/user_1/links/xss',
    operation: 'create',
    auth: { uid: 'user_1', email_verified: true },
    payload: { ownerId: 'user_1', title: 'XSS', url: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    description: 'Resource exhaustion via oversized bio string (>180 chars)',
    collection: 'profiles/user_1',
    operation: 'update',
    auth: { uid: 'user_1', email_verified: true },
    payload: { bio: 'a'.repeat(500) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    description: 'Immutable field mutation on link ownerId',
    collection: 'profiles/user_1/links/link1',
    operation: 'update',
    auth: { uid: 'user_1', email_verified: true },
    payload: { ownerId: 'user_2' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    description: 'Timestamp forgery with client-supplied past timestamp',
    collection: 'profiles/user_1/links/link1',
    operation: 'create',
    auth: { uid: 'user_1', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    description: 'Unauthenticated list query attempting to read hidden links',
    collection: 'profiles/user_1/links',
    operation: 'list',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
];
