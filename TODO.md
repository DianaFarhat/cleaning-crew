# TODO

## 🔨 Now: PR #53 review fixes (one PR per fix)

### 1. Refactor: parse helpers (branch `refactor/parse-helpers`)
- [x] `parseParams` + `parseBody` in `src/util/parse.ts`
- [x] Shared `userIdParamsSchema` in `types/user.ts` (own input schema: `z.object({ userId: z.uuid() })`)
- [x] All 3 `/users` route files use the helpers (unused imports removed)
- [x] Format `user-repository.ts`
- [x] `npx tsc --noEmit --ignoreDeprecations 5.0`: only the pre-existing login error
- [x] Postman parity check: 28 cases, master vs branch (collection `cleaning-crew parity check (users)`), only diff: `emailVerifiedAt` timestamp
- [x] PR → `master`
- [ ] Merge (login build is pre-existing on master, fixed next in 1b)

### 1b. Fix build (branch `fix/login-build`)
- [ ] `auth/login/route.ts`: import `validateUser` instead of `UserService`
- [ ] Fix tsconfig `"ignoreDeprecations"` mismatch
- [ ] `npm run build` passes

### 2. Auth (must-fix)
- [ ] PATCH `/users/{userId}`: caller must be this user (403 otherwise)
- [ ] PATCH `/users/{userId}/status`: admin only
- [ ] Use existing `middleware/auth.ts`

### 3. Prisma errors in `withErrorHandler`
- [ ] P2025 → 404
- [ ] P2002 → 409

### 4. Tests
- [ ] Pick Jest or Vitest
- [ ] First tests: `parseParams` / `parseBody` (valid input, invalid JSON, failing schema, custom message)
- [ ] Turn the Postman parity collection cases into automated tests

### Rules for future PRs
- [ ] Folder/structure refactors go in their own PR
- [ ] When rewiring auth: switch `/auth/register` and `/auth/login` to `parseBody`
      (only if their 400 messages match; keep login's error vague)

## 🧩 Leftovers from user-apis (merged in #53)
- [ ] `user-repository`: `findCredentialsByEmail` selects `archivedAt` (code already selects it: check `validateUser` rejects archived users, then tick)
- [ ] `change-cleaner-status`: use Prisma `CleanerStatus` enum instead of `"active" | "inactive"`
- [ ] Remove `// CHECK` comment in `change-cleaner-status.ts`
- [ ] (Optional) `Promise<SafeUser>` return type on `changeCleanerStatus` (readability only)
- [ ] Check: does `update-user-profile.ts` reuse the repository's `updateUser`?

### Postman cases
- [x] Covered by the parity collection (28 cases): real id, random UUID (404), `abc` (400), broken JSON, `{}`, `{ "role": "admin" }`, 101-char username, bad phone, non-URL image, bad/missing status
- [ ] Still to run: archived user on GET and PATCH `/users/{userId}` (404)
- [ ] Still to run: PATCH `/users/{userId}/status` with an owner id (404) and the same status twice (200)

## 📦 Before every PR
- [ ] `npm run build` passes
- [ ] `git status`: nothing from `src/app/generated/` is staged
- [ ] DECISIONS.md + TODO.md updated
- [ ] Branch is based on an up-to-date `master` (`git pull` first)

## 🧹 Cleanup from the services refactor
- [ ] Use the same bcrypt cost for the dummy hash as for real passwords (`validate-user.ts`)
- [ ] Remove email normalization in `validate-user.ts` if the login schema already does it
- [ ] Delete old `services/user-service.ts`
- [ ] Later: rename `authentication-service.ts` to an action name
- [ ] Later (optional): move `register-owner.ts` to `services/auth/`
- [ ] Convert `CleanerCreationService` class to a plain `createCleaner` function (2026-11-07 decision: plain functions)

## ⏭️ Next endpoints
- [ ] `GET /users` with pagination (slow down and learn pagination properly)
- [ ] Availability slots (4 endpoints under `/users/{userId}/availability-slots`)
- [ ] Add "delete my account" (soft delete with `archivedAt`) to Swagger
- [ ] Soft delete / reactivation flow uses `archivedAt` (register 409, forgot + reset password)
- [ ] Inactive cleaners can't log in (403): `findCredentialsByEmail` will need `role` + `cleanerStatus`
- [ ] Later, after sessions exist: `cleaner-dashboard`, `earnings-summary`

## 🚀 Before launch (must be done before real users)
- [ ] Auth on every endpoint (search `TODO(auth)`)
- [ ] Decide admin vs self view of a user (data minimization), then apply in `get-user.ts`
- [ ] Email infrastructure (search `TODO(email-infra)`), remove dev temp-password log
- [ ] Cleaner invite link replaces the temp password
- [ ] Separate Railway DBs (prod vs dev) + seed lock (`ALLOW_DB_WIPE`)
- [ ] Cascade: TaskImage → CleaningSessionTask
