# TODO

## 🔨 Now: PR #53 review fixes (one PR per fix)

### 1. Refactor: parse helpers (branch `refactor/parse-helpers`)
- [x] `parseParams` + `parseBody` in `src/util/parse.ts`
- [x] Shared `userIdParamsSchema` in `types/user.ts`
- [x] All 3 `/users` route files use the helpers (unused imports removed)
- [x] Format `user-repository.ts`
- [x] `npx tsc --noEmit --ignoreDeprecations 5.0`: only the pre-existing login error
- [ ] Postman: every 400 body is the same as before (bad uuid, broken JSON, bad fields)
- [ ] PR → `master`


### 2. Auth (must-fix)
- [ ] PATCH `/users/{userId}`: caller must be this user (403 otherwise)
- [ ] PATCH `/users/{userId}/status`: admin only
- [ ] Use existing `middleware/auth.ts`

### 3. Prisma errors in `withErrorHandler`
- [ ] P2025 → 404
- [ ] P2002 → 409

### 4. Tests
- [ ] Pick Jest or Vitest
- [ ] Turn the Postman cases below into automated tests

### Rules for future PRs
- [ ] Folder/structure refactors go in their own PR
- [ ] When rewiring auth: switch `/auth/register` and `/auth/login` to `parseBody`
      (only if their 400 messages match; keep login's error vague)

## 🧩 Leftovers from user-apis (merged in #53)
- [ ] `user-repository`: `findCredentialsByEmail` selects `archivedAt` (otherwise archived users can log in)
- [ ] `change-cleaner-status`: use Prisma `CleanerStatus` enum instead of `"active" | "inactive"`
- [ ] Remove `// CHECK` comment in `change-cleaner-status.ts`
- [ ] (Optional) `Promise<SafeUser>` return type on `changeCleanerStatus` (readability only)
- [ ] Check: does `update-user-profile.ts` reuse the repository's `updateUser`?

### Postman cases still to run
- [ ] GET `/users/{userId}`: real id (200, no `passwordHash`), random UUID (404), `abc` (400), archived id (404)
- [ ] PATCH `/users/{userId}`: each field alone (200), `{}` (200 unchanged), `{ "role": "admin" }` (200, role unchanged), 101-char username (400), bad phone (400), non-URL image (400), archived/missing user (404)
- [ ] PATCH `/users/{userId}/status`: repeat request (200), random UUID (404), `abc` (400), owner id (404), bad status (400), broken JSON (400)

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
- [ ] Fix build (own PR): `auth/login/route.ts` imports `UserService`, but `validate-user.ts` now exports `validateUser`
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
- [ ] Fix tsconfig `"ignoreDeprecations": "6.0"` mismatch
- [ ] Cascade: TaskImage → CleaningSessionTask