# Cerdik Security Specification (Payload-First TDD)

## 1. Data Invariants
1. All student profile data (`users/{userId}`), including email PII, XP, and streaks, can only be read, created, or updated by the verified owning user (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. Subcollections (`quizAttempts`, `flashcards`, `tutorMessages`) cannot exist without an active parent `/users/{userId}` profile document owned by the caller.
3. All `createdAt` and `updatedAt` timestamps must equal `request.time`.
4. `uid`, `userId`, and `createdAt` are immutable after creation.
5. Every string field and document ID path segment has strict length and character constraints to prevent Denial-of-Wallet resource exhaustion.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated read/write** on `/users/uid123` -> `PERMISSION_DENIED`.
2. **Unverified email write** (`email_verified: false`) -> `PERMISSION_DENIED`.
3. **Cross-user PII read** (`auth.uid = attacker` reading `/users/victim`) -> `PERMISSION_DENIED`.
4. **Identity spoofing** on `quizAttempts` (`userId: "victim"` under `/users/attacker/quizAttempts/1`) -> `PERMISSION_DENIED`.
5. **Shadow / ghost field injection** (`{ ...validUser, isAdmin: true }`) -> `PERMISSION_DENIED`.
6. **Orphan subcollection write** (creating `flashcard` when parent `/users/{uid}` does not exist) -> `PERMISSION_DENIED`.
7. **Timestamp forgery** (`createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()`) -> `PERMISSION_DENIED`.
8. **Immortal field mutation** (updating `uid` or `createdAt` on `/users/{uid}`) -> `PERMISSION_DENIED`.
9. **Resource exhaustion / 1MB string** (`front` > 300 chars or `answer` > 4000 chars) -> `PERMISSION_DENIED`.
10. **ID poisoning** (document ID containing invalid chars or > 128 chars) -> `PERMISSION_DENIED`.
11. **Invalid score manipulation** (`score: 99` when `totalQuestions: 5`, or negative `xp`) -> `PERMISSION_DENIED`.
12. **Blanket collection list scraping** (`list` on `/users` or cross-user subcollections) -> `PERMISSION_DENIED`.
