# MyScheduler Security Specification

## 1. Data Invariants
1. **Strict Owner Isolation (PII Safe):** Every document under `/users/{userId}` and its subcollections (`subjects`, `classes`, `attendanceLogs`, `tasks`) belongs solely to `userId`. Only an authenticated, email-verified user whose `request.auth.uid == userId` can read or mutate their records.
2. **Immutable Ownership & Creation Time:** `uid`, `ownerId`, and `createdAt` cannot be modified after creation.
3. **Server Timestamp Integrity:** `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
4. **No Shadow Fields:** Every document enforces `hasAll` and `hasOnly` on create and `affectedKeys().hasOnly(...)` on every update action.
5. **Strict ID & Value Bounds:** All path IDs match `^[a-zA-Z0-9_\-]+$` (length ≤ 128), every string has explicit min/max length bounds, and every numeric counter is range-bounded.
6. **Referential Integrity on Classes & Attendance Logs:** Creating a `ClassSlot` or `AttendanceLog` verifies the referenced `subjectId` exists under the owner's `subjects` subcollection.
7. **Zero Blanket Reads:** No rule allows `isSignedIn()` blanket reads or unfiltered list access. Every `allow list` verifies `userId == request.auth.uid && resource.data.ownerId == request.auth.uid`.

## 2. Dirty Dozen Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated read of `/users/alice`.
2. Authenticated user `bob` reading `/users/alice` (PII email leak attempt).
3. Authenticated user `bob` listing `/users/alice/subjects`.
4. Creating `/users/alice/subjects/s1` with `ownerId: "bob"` (identity spoofing).
5. Creating `/users/alice/subjects/s1` with extra ghost field `isAdmin: true` (shadow field injection).
6. Creating `/users/alice/subjects/bad..id` containing invalid characters (path variable poisoning).
7. Creating `/users/alice/subjects/s2` with `attended: -5` or `targetPercent: 150` (numeric boundary bypass).
8. Updating `/users/alice/subjects/s1` to change `ownerId` or `createdAt` (immutable field tampering).
9. Updating `/users/alice/subjects/s1` with a 500-char `name` (value poisoning / resource exhaustion).
10. Creating `/users/alice/classes/c1` referencing nonexistent `subjectId: "missing"` (orphan class write).
11. Creating `/users/alice/tasks/t1` with client-forged `createdAt` timestamp instead of `request.time`.
12. Unverified email account (`email_verified == false`) attempting to create or update `/users/alice`.
