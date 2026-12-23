# Widgetable Firestore Security Specification

## 1. Data Invariants
1. **User Isolation & PII Protection**: `/users/{userId}` holds only public-safe widget fields. Sensitive PII (`email`, `trackingConsent`) resides strictly in `/users/{userId}/private/info` readable and writable only by the owning user.
2. **Owner Integrity**: Every `create` on `/pets/{petId}`, `/pins/{pinId}`, and `/moments/{momentId}` must bind `ownerId` or `authorId` to `request.auth.uid`, and immutable fields cannot be reassigned on `update`.
3. **Strict Temporal Integrity**: All `createdAt` / `updatedAt` fields must equal `request.time` on write.
4. **Volumetric Bounds & ID Hardening**: Document IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars) and all string fields enforce explicit `.size()` maximums matching `firebase-blueprint.json`.
5. **No Blanket Reads or Client-Trusted Queries**: All `list` rules constrain `resource.data` against `request.auth.uid` or public-non-PII scope with explicit checks.

## 2. The "Dirty Dozen" Rejection Payloads
1. Unauthenticated read/write to `/users/u1/private/info`.
2. User `u2` attempting to read `u1`'s `/users/u1/private/info` (PII leak).
3. User `u1` creating `/users/u1` with shadow field `isAdmin: true`.
4. User `u1` creating `/users/u1` with `uid: "u2"` (Identity spoofing).
5. User `u1` creating `/users/u1` with fake `updatedAt: "2020-01-01"` (Timestamp tampering).
6. User `u1` updating `/users/u1` with `displayName` exceeding 60 chars (Value poisoning).
7. User `u1` creating `/pins/p1` with `authorId: "u2"` (Author spoofing).
8. User `u1` updating `/pins/p1` (Pins are immutable once sent).
9. User `u1` creating `/moments/m1` with `likeCount: 9999` (Inflated counter on create).
10. User `u1` creating `/moments/m1` with 500-char `caption` (Denial of wallet).
11. User `u1` injecting a 200-char invalid document ID `/pets/@@@...` (ID poisoning).
12. User `u1` deleting `/users/u2` (Unauthorized deletion).
