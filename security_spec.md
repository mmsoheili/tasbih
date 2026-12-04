# Garden of Noor — Firestore Security Specification (Phase 0)

## Data Invariants
1. Every document under `/users/{userId}/...` belongs strictly to `userId == request.auth.uid` with `request.auth.token.email_verified == true`.
2. Subcollections (`dailyLogs`, `noorState`, `noorWorlds`, `noorCompleted`) require parent `/users/{userId}` existence via `exists()` / `existsAfter()` (Master Gate).
3. All `list` queries on subcollections enforce `resource.data.uid == request.auth.uid` without calling `get()` or `exists()`.
4. Completed world records (`/users/{userId}/noorCompleted/{recordId}`) are immutable once created (`allow update: if false`).
5. Every string and array enforces explicit `.size()` boundaries and regex ID validation (`^[a-zA-Z0-9_\-]+$`).
6. All timestamps (`createdAt`, `updatedAt`) must equal `request.time`; `createdAt` and `uid` are immutable on update.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/users/alice/noorState/summary`.
2. Unverified email (`email_verified: false`) writing to `/users/alice/noorWorlds/istighfar`.
3. Cross-user read/write: `bob` reading or writing `/users/alice/noorWorlds/istighfar`.
4. Shadow field injection: adding `isAdmin: true` to `/users/alice/noorState/summary`.
5. Client timestamp spoofing: setting `updatedAt` to a past timestamp instead of `request.time`.
6. Immortal field mutation: changing `createdAt` or `uid` on update of `/users/alice/noorWorlds/istighfar`.
7. ID poisoning: creating `/users/alice/noorWorlds/a*200_invalid!id` (> 128 chars or invalid chars).
8. Array flooding: writing 50 items into `unlockedCosmetics` (limit 30).
9. Value poisoning: setting `currentCount: 9999` (limit 100) or negative `coins: -5`.
10. Terminal state bypass: attempting to `update` an archived document in `/users/alice/noorCompleted/{recordId}`.
11. Orphaned write: creating `/users/alice/noorState/summary` when parent `/users/alice` does not exist.
12. Unscoped list query: listing `/users/alice/noorWorlds` without matching `where('uid', '==', 'alice')`.
