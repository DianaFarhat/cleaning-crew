# TODO

## 🔨 Now: auth (branch `feat/route-protection`)

**Next step** — Get PR #56 reviewed and merged. Meanwhile: Jest tests (section 4, branch `test/jest-setup`, built on top of #56). Then Prisma errors (section 3).

### Login and Register validation — 26 December 2026

- [x] Use `parseBody` in both routes. Login supplies `getLoginValidationMessage`. Register uses the default message and Zod field details.
- [x] Login passed 35/35 Postman checks, including successful login and the generic 401 response for unknown accounts, wrong passwords and archived accounts.
- [x] Register passed 10/10 Postman checks for missing fields and malformed JSON.

### 2. Authenticate + authorize the 4 `/users` routes
Scope: every existing `/users` route (grew from 2 to 4, because GET and POST were wide open).

| Route | Allowed | Helper |
|---|---|---|
| PATCH `/users/{userId}` | that user | `requireSelf` |
| GET `/users/{userId}` | that user or an admin | `requireSelfOrAdmin` |
| PATCH `/users/{userId}/status` | admin | `requireAdmin` |
| POST `/users` | admin | `requireAdmin` |

Public on purpose: register, login, logout.

#### Setup

- [x] Old local branches `fix/login-build` + `feat/auth-checks` deleted; fresh `feat/auth-checks` from `master`
- [x] Removed unused `src/proxy.ts` (empty pass-through), pushed straight to `master`
- [x] Read the existing auth code: login, logout, `authentication-service.ts`, `middleware/auth.ts` (written, unused), `middleware/authorize.ts` (empty)

#### Decisions (see DECISIONS.md)

- [x] Auth checks run in the route handlers, not proxy/middleware
- [x] Tokens travel in httpOnly cookies, refresh is automatic (Swagger v1.11.0)
- [x] Every protected request loads the user from the DB (JWT holds only `userId`)
- [x] `mustChangePassword` is for cleaners only (Swagger v1.11.0)
- [x] `authenticate` hands the user to the route as a third argument: `(req, ctx, user)` with `AuthUser = { userId, role }`

#### Build

- [x] `authenticate`: pass `ctx` through to the route; `withErrorHandler` stays the outer wrapper (so 401s become JSON)
- [x] `UserRepository.findAuthInfoById(userId)` → selects only `{ userId, role, archivedAt }`
- [x] `authenticate`: user not found or archived → 401
- [x] `ForbiddenException` (403) in `util/exceptions/http/`
- [x] `middleware/authorize.ts`: `requireSelf`, `requireSelfOrAdmin` and `requireAdmin` → 403
- [x] `withErrorHandler` takes `NextRequest` (`authenticate` reads cookies)
- [x] Wire PATCH `/users/{userId}` → `requireSelf`
- [x] Wire PATCH `/users/{userId}/status` → `requireAdmin`
- [x] Wire GET `/users/{userId}` → `requireSelfOrAdmin`
- [x] Wire POST `/users` → `requireAdmin`
- [x] `types/token.ts`: delete `AuthRequest` (its `userId` is no longer used) and use `NextRequest` in `middleware/auth.ts`
- [x] `npm run build` passes

#### Test (Postman)
Collection `Yalla Crew: route protection (feat/route-protection)`: 29 requests, 56/56 checks passed on a separate test database (same migrations + seed). The archived user checks were run separately.

- [x] Checked against the dev database too: all 4 routes as admin, owner, cleaner and not logged in
- [x] No cookie → 401 on all 4 routes
- [x] PATCH `/users/{userId}`: same user → 200; another user → 403; admin on someone else → 403
- [x] GET `/users/{userId}`: same user → 200; admin → 200; another user → 403
- [x] PATCH `/users/{userId}/status`: cleaner/owner → 403; admin → 200
- [x] POST `/users`: cleaner/owner → 403; admin → 201
- [x] Only the `refreshToken` cookie → 200 and a new `token` cookie
- [x] Archived user's old cookie → 401
- [ ] Users parity collection: log in first (it sends no cookie, so it now gets 401s), then rerun
- [ ] Rerun the login smoke test

#### Wrap up

- [x] DECISIONS.md + TODO.md updated
- [x] PR → `master` opened (#56)
- [ ] Review + merge (#56)

## 🔐 Auth follow-ups (separate PRs, after this branch)
#### Contract alignment (Swagger v1.11.0)

- [ ] Login returns `{ mustChangePassword, user }` (currently `{ message }`)
- [ ] Same PR: `mustChangePassword = role === "cleaner" && passwordChangedAt === null`
- [ ] Login 403: email not verified, or cleaner inactive (`findCredentialsByEmail` will need `role`, `cleanerStatus`, `emailVerified`)
- [ ] `GET /auth/me` → `{ mustChangePassword, user }`: add to the contract + build it (the frontend needs it after a page refresh; httpOnly cookies can't be read by JS)
- [ ] Logout returns 204 (currently 200 + message), and uses the shared `authService` instead of `new AuthenticationService()`
- [ ] Contract vs `userSchema`: `emailVerifiedAt` is returned but not in the contract's `User` (add it to the contract or drop it)

#### Security

- [ ] Cookies: set `sameSite` explicitly (CSRF protection)
- [x] `refreshToken`: its own secret, so it can't be used as an access token
- [ ] Later: `passwordChangedAt` invalidates tokens issued before it

#### Small cleanups

- [x] `validate-user.ts`: `"archivedAt" in creds &&` is redundant (always selected), use `creds.archivedAt`
- [x] `validate-user.ts`: header comment says `services/user/`, file is in `services/auth/`

## ✅ Done: PR #53 review fixes (one PR per fix)

### 1. Refactor: parse helpers (branch `refactor/parse-helpers`) ✅ merged (#54)

- [x] `parseParams` + `parseBody` in `src/util/parse.ts`
- [x] Shared `userIdParamsSchema` in `types/user.ts` (own input schema: `z.object({ userId: z.uuid() })`)
- [x] All 3 `/users` route files use the helpers (unused imports removed)
- [x] Format `user-repository.ts`
- [x] `npx tsc --noEmit --ignoreDeprecations 5.0`: only the pre-existing login error
- [x] Postman parity check: 28 cases, master vs branch (collection `cleaning-crew parity check (users)`), only diff: `emailVerifiedAt` timestamp
- [x] PR → `master`
- [x] Merge (#54)

### 1b. Fix build (branch `fix/login-build`) ✅ merged (#55)

- [x] `auth/login/route.ts`: import `validateUser` instead of `UserService`
- [x] `auth/login/route.ts`: remove dead try/catch (`validateUser` throws `InvalidCredentialsException` → `withErrorHandler`) and unused imports (`UserRepository`, `authenticate`)
- [x] Fix tsconfig `"ignoreDeprecations"` mismatch: `"6.0"` → `"5.0"` (installed TypeScript is 5.9.3)
- [x] `npm run build` passes
- [x] Postman login smoke test 8/8 (collection `Login smoke test (fix/login-build)`): correct login 200 + cookie, wrong password and unknown email both 401 with identical bodies, missing field 400
- [x] PR → `master`
- [x] Review fix: remove leftover `// ← check the folder` comment on the `validateUser` import
- [x] Review fix: DECISIONS.md note, `ignoreDeprecations` "5.0" must change when upgrading to TypeScript 6
- [x] Merge (#55)

### 1c. Security: upgrade Next.js (branch `chore/upgrade-next`)

- [x] Next.js 16.4.2 → 16.5.1 (known security vulnerability, flagged by `next build`)
- [x] `eslint-config-next` 16.4.2 → 16.5.1 (matches Next)
- [x] `npm run build` passes (Next.js 16.5.1)
- [x] Rerun both Postman collections (users parity check + login smoke test)
- [x] Merged straight to `master` (no PR)
- [x] `npm audit fix` (no `--force`): 13 → 3 vulnerabilities (fixed cross-spawn, zod, fast-uri, minimatch); build passes
- [ ] Remaining 3 high (`effect` via Prisma CLI): wait for a Prisma release that fixes it, then rerun `npm audit`

### 1d. Fix missing dependency (pushed straight to `master`)

- [x] `npm install libphonenumber-js` (used in `lib/validation/phone.ts`, never saved in package.json; only worked because it was left over in `node_modules`)
- [x] `npm run build` passes on a fresh install

## 🔜 After auth

### 3. Prisma errors in `withErrorHandler`

- [ ] P2025 (record not found) → 404
- [ ] `UserRepository.updateUser`: only match users who aren't archived (`archivedAt: null`). Archiving keeps the row, so without this P2025 is never thrown for an archived user
- [ ] P2002 (duplicate value) → 409 as a safety net (register and create cleaner already handle it)

### 4. Tests

- [x] Pick Jest or Vitest → Jest (see DECISIONS.md)
- [x] Jest setup: `jest.config.mjs` + `npm test` (branch `test/jest-setup`)
- [ ] `requireSelf` tests
- [ ] `requireAdmin` + `requireSelfOrAdmin` tests
- [ ] `authenticate` tests (no cookie, archived user → 401)
- [ ] `parseParams` / `parseBody` (valid input, invalid JSON, failing schema, custom message)
- [ ] Turn the Postman parity collection cases into automated tests
- [ ] Turn the Postman login smoke test into automated tests

### Rules for future PRs

- [ ] Folder/structure refactors go in their own PR

## 🧩 Leftovers from user-apis (merged in #53)

- [x] `user-repository`: `findCredentialsByEmail` selects `archivedAt`, and `validateUser` rejects archived users (checked in code)
- [x] `change-cleaner-status`: use Prisma `CleanerStatus` enum instead of `"active" | "inactive"`
- [x] Remove `// CHECK` comment in `change-cleaner-status.ts`
- [x] (Optional) `Promise<SafeUser>` return type on `changeCleanerStatus` (readability only)
- [x] Check: does `update-user-profile.ts` reuse the repository's `updateUser`?

### Postman cases

- [x] Covered by the parity collection (28 cases): real id, random UUID (404), `abc` (400), broken JSON, `{}`, `{ "role": "admin" }`, 101-char username, bad phone, non-URL image, bad/missing status
- [x] archived user on GET `/users/{userId}` as an admin (404)
- [x] Archived login and wrong password both return 401 with the error `Invalid email or password`.
- [x] PATCH `/users/{userId}/status` with an owner id (404) and the same status twice (200)

## 📦 Before every PR

- [ ] `npm run build` passes
- [ ] `git status`: nothing from `src/app/generated/` is staged
- [ ] Stage files by name (no `git add .`), and check `git status` shows only the files you changed
- [ ] DECISIONS.md + TODO.md updated
- [ ] Branch is based on an up-to-date `master` (`git pull` first)

## 🧹 Cleanup from the services refactor

- [x] Use the same bcrypt cost for the dummy hash as for real passwords (`validate-user.ts`): both use 10
- [ ] Use one bcrypt package (register uses `bcrypt`, `validate-user.ts` uses `bcryptjs`)
- [x] Remove email normalization in `validate-user.ts` if the login schema already does it
- [x] Delete old `services/user-service.ts`
- [ ] Later: rename `authentication-service.ts` to an action name
- [ ] Later (optional): move `register-owner.ts` to `services/auth/`
- [ ] Convert `CleanerCreationService` class to a plain `createCleaner` function (2026-11-07 decision: plain functions)

## 🧰 Repo housekeeping

- [ ] (Optional) `chore/remove-ai-skills`: untrack `.claude/skills/` and `.windsurf/` (tool-made links into `.agents/skills/`, they break when the project folder moves) and add them + `.agents/` to `.gitignore`
- [ ] Delete stray `C:\Users\ccss\package-lock.json` (outside the repo, triggers a Next.js warning on build)
- [ ] When upgrading to TypeScript 6: set tsconfig `"ignoreDeprecations"` back to `"6.0"` (see DECISIONS.md), or the build breaks
- [ ] `npm audit fix` (no `--force`), in its own PR: fixes `js-yaml` + `semver`. The rest wait for Prisma and Jest releases

## ⏭️ Next endpoints

- [ ] `GET /users` with pagination (slow down and learn pagination properly)
- [ ] Availability slots (4 endpoints under `/users/{userId}/availability-slots`)
- [ ] Add "delete my account" (soft delete with `archivedAt`) to Swagger
- [ ] Soft delete / reactivation flow uses `archivedAt` (register 409, forgot + reset password)
- [ ] Later, after sessions exist: `cleaner-dashboard`, `earnings-summary`

## 🚀 Before launch (must be done before real users)

- [ ] Auth on every endpoint (search `TODO(auth)`)
- [ ] GET `/users/{userId}`: owners can also view cleaners assigned to their sessions (needs sessions first)
- [ ] Decide admin vs self view of a user (data minimization), then apply in `get-user.ts`
- [ ] Email infrastructure (search `TODO(email-infra)`), remove dev temp-password log
- [ ] Cleaner invite link replaces the temp password
- [ ] Separate Railway DBs (prod vs dev) + seed lock (`ALLOW_DB_WIPE`)
- [ ] Cascade: TaskImage → CleaningSessionTask
