# Security Specification & TDD Audit — Wasla (وصلة)

## 1. Data Invariants
1. **Profile Ownership & Immutability**: A `/profiles/{profileId}` document can only be created or modified by the verified authenticated user whose `request.auth.uid == profileId` and `incoming().ownerId == request.auth.uid`. `ownerId` and `createdAt` are immutable after creation. No PII (email, phone, physical address) is stored in `profiles`.
2. **Handle Uniqueness & Integrity**: A `/handles/{handle}` document must match `^[a-z0-9_-]{3,32}$` for both the document ID and `incoming().handle`, and can only be created or deleted by its verified `ownerId == request.auth.uid`.
3. **Link Relational Sync (Master Gate)**: A `/profiles/{profileId}/links/{linkId}` document cannot exist without an existing parent `/profiles/{profileId}` whose `ownerId == request.auth.uid`.
4. **Hidden Link Privacy (Secure List Queries)**: Unauthenticated or non-owner visitors listing `/profiles/{profileId}/links` can only read documents where `resource.data.isActive == true`. Hidden/draft links (`isActive == false`) are strictly restricted to the profile owner.
5. **URL & Payload Safety**: Every `url` must match `^(https?://|mailto:|tel:).+$` (blocking `javascript:` and `data:` XSS schemes) and stay within `<= 500` characters. All strings and numbers have strict type and boundary checks, and timestamps must equal `request.time`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Identity Spoofing on Profile Create**: Creating `/profiles/otherUid` while signed in as `attackerUid` -> `PERMISSION_DENIED`.
2. **Owner Field Hijack on Profile Create**: Creating `/profiles/attackerUid` with `ownerId: "victimUid"` -> `PERMISSION_DENIED`.
3. **Shadow / Ghost Field Injection**: Creating or updating a profile or link with an extra `isVerified: true` or `role: "admin"` field -> `PERMISSION_DENIED` (`hasOnly` rejection).
4. **Unverified Email Bypass**: Attempting to write profile/link with `email_verified: false` -> `PERMISSION_DENIED`.
5. **Handle Hijacking**: Creating `/handles/taken` when `/handles/taken` already exists with another `ownerId`, or deleting someone else's handle -> `PERMISSION_DENIED`.
6. **Handle Format Poisoning**: Creating `/handles/INVALID_UPPERCASE!` or 2-char handle -> `PERMISSION_DENIED`.
7. **Orphaned Link Creation**: Creating `/profiles/nonExistentUid/links/link1` without an existing parent profile -> `PERMISSION_DENIED`.
8. **XSS Scheme Injection in Link URL**: Creating a link with `url: "javascript:alert(1)"` -> `PERMISSION_DENIED`.
9. **Resource Exhaustion (1MB String)**: Updating `bio` or `title` with a 5,000-character string -> `PERMISSION_DENIED`.
10. **Immutable Field Mutation**: Updating `createdAt` or `ownerId` on an existing profile or link -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Creating/updating a link with a backdated `createdAt` or `updatedAt != request.time` -> `PERMISSION_DENIED`.
12. **Hidden Link Scraping**: An unauthenticated or non-owner client running a list query on `/profiles/{profileId}/links` without `where("isActive", "==", true)` -> `PERMISSION_DENIED`.
