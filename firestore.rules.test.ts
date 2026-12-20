/**
 * Security rules TDD specification for MyScheduler.
 * Documents the expected behavior for each of the Dirty Dozen adversarial payloads.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  actor: { uid: string | null; emailVerified: boolean };
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated profile read',
    operation: 'get',
    path: '/users/alice',
    actor: { uid: null, emailVerified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-user PII email read',
    operation: 'get',
    path: '/users/alice',
    actor: { uid: 'bob', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-user subjects list scraping',
    operation: 'list',
    path: '/users/alice/subjects',
    actor: { uid: 'bob', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Identity spoofing via ownerId',
    operation: 'create',
    path: '/users/alice/subjects/s1',
    actor: { uid: 'alice', emailVerified: true },
    payload: { ownerId: 'bob', name: 'Calculus' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow field injection',
    operation: 'create',
    path: '/users/alice/subjects/s1',
    actor: { uid: 'alice', emailVerified: true },
    payload: { ownerId: 'alice', name: 'Physics', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Path variable ID poisoning',
    operation: 'create',
    path: '/users/alice/subjects/bad..id',
    actor: { uid: 'alice', emailVerified: true },
    payload: { ownerId: 'alice', name: 'History' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Numeric boundary bypass',
    operation: 'create',
    path: '/users/alice/subjects/s2',
    actor: { uid: 'alice', emailVerified: true },
    payload: { ownerId: 'alice', attended: -5, targetPercent: 150 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable ownerId tampering',
    operation: 'update',
    path: '/users/alice/subjects/s1',
    actor: { uid: 'alice', emailVerified: true },
    payload: { ownerId: 'mallory' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Oversized name value poisoning',
    operation: 'update',
    path: '/users/alice/subjects/s1',
    actor: { uid: 'alice', emailVerified: true },
    payload: { name: 'A'.repeat(500) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Orphan class referencing missing subject',
    operation: 'create',
    path: '/users/alice/classes/c1',
    actor: { uid: 'alice', emailVerified: true },
    payload: { ownerId: 'alice', subjectId: 'missing' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Client-forged createdAt timestamp',
    operation: 'create',
    path: '/users/alice/tasks/t1',
    actor: { uid: 'alice', emailVerified: true },
    payload: { ownerId: 'alice', createdAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unverified email account write',
    operation: 'create',
    path: '/users/alice',
    actor: { uid: 'alice', emailVerified: false },
    payload: { uid: 'alice', displayName: 'Alice' },
    expected: 'PERMISSION_DENIED',
  },
];
