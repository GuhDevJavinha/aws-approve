# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this is

A Next.js app (pt-BR UI) for practicing AWS/GCP/Azure/GitHub certification exams ("simulados") behind a single-account login. Package manager is **bun** (`bun@1.3.10`, see `packageManager` in `package.json`) — prefer `bun <script>` / `bunx <tool>` over npm/npx.

## Commands

```bash
bun dev              # next dev
bun run build        # next build
bun run start        # next start
bun run lint         # eslint (flat config, eslint-config-next core-web-vitals + typescript, no custom rules)
bun run test         # vitest run (jsdom environment)
bun run test:watch   # vitest (watch mode)
bunx vitest run app/lib/certifications/catalog.test.ts   # single test file
bunx tsc --noEmit    # type-check without emitting (not a package.json script)
```

Tests cover the catalog (`app/lib/certifications/catalog.test.ts`), the exam engine's pure logic (`app/lib/exam/grading.test.ts`, `question-status.test.ts`, `build-attempt.test.ts` incl. the `excludeMatchAndOrder` filter, `app/lib/storage/attempt-storage.test.ts` incl. normalization of old attempts missing `immediateFeedback`/`locked`/`excludeMatchAndOrder`) and the exam components (`app/components/exam/*.test.tsx`: question components in reveal mode, `exam-intro` toggles, `exam-review` filter/navigation/panel, and the `exam-runner` immediate-feedback flow incl. resume from localStorage). Component tests use Testing Library (`vitest.setup.ts` loads jest-dom and auto-cleanup; shared fixtures in `app/lib/exam/test-fixtures.ts`). Not covered: the timer/pause, `exam-results` table, and the `order`/`match` flows inside the runner.

## Project layout: everything but `public/` lives under `app/`

`_data`, `components`, `hooks`, `lib`, `scripts`, and `types` are nested inside `app/` (e.g. `app/lib`, `app/components`) alongside the route files — this is a deliberate reorganization, not the Next.js default. The path alias `@/*` maps to `./app/*` (`tsconfig.json`, mirrored manually in `vitest.config.ts` since Vitest doesn't read `tsconfig.json` paths), so `@/lib/...`, `@/components/...`, `@/types/...`, `@/_data/...`, `@/hooks/...` all resolve under `app/`. A route file that needs to reference another route file by absolute path uses `@/login/actions` (no `/app` segment — the alias already implies it).

`public/` is the one folder that **cannot** move into `app/` — Next.js requires it at the project root, sibling to `app/` (it's how static assets get served from `/`). `proxy.ts` (see below) has the same constraint: it must stay at the project root too, since Next.js only looks for it at the same level as `app/`, never inside it.

## Architecture

### Auth: proxy.ts vs. the DAL — both matter, for different reasons

This Next.js version (16.3.4) renamed `middleware.ts` to **`proxy.ts`** — there is no `middleware.ts` in this repo, `proxy.ts` at the root *is* the middleware, and it defaults to the Node.js runtime (stable since Next 15.5, default since 16), which is why it's safe to call the AWS SDK directly from it. It checks for the access-token cookie (`ACCESS_TOKEN_COOKIE`, `app/lib/auth/session-cookies.ts`) against `config.matcher = ["/certificacoes/:path*", "/simulados/:path*", "/hub/:path*", "/exam/:path*", "/conta/:path*", "/historico/:path*"]` (see `app/lib/auth/protected-paths.ts` for the matching prefixes). If missing but a refresh-token cookie is present, it calls Cognito's `REFRESH_TOKEN_AUTH` flow (`app/lib/auth/cognito.ts`'s `refreshTokens()`) and redirects back to the same URL with fresh cookies set — a real request/response round trip, because Server Components read cookies from the incoming request, not from cookies set on an outgoing response, so there's no way to refresh and continue the *same* render. If both cookies are absent (or the refresh fails), it redirects to `/login`. It does not itself confirm the access token is still valid with Cognito — that's the DAL's job.

The real check is the **DAL pattern**: `app/lib/auth/dal.ts`'s `getSession()` reads the access-token cookie via `next/headers` `cookies()` and calls `getCognitoUser()`, which hits Cognito's `GetUser` API with that token — a live call, not local verification, so a revoked/global-signed-out token is caught immediately. Every protected layout/page calls this explicitly — `app/(app)/layout.tsx`, `app/exam/[slug]/page.tsx`, `app/page.tsx` — rather than trusting the proxy. When adding a new protected route, **both** need updating: `PROTECTED_PREFIXES` in `app/lib/auth/protected-paths.ts` (and `proxy.ts`'s `config.matcher`) for the fast redirect/refresh, *and* an explicit `getSession()` call in the route for the actual gate. Note `app/hub/page.tsx` sits outside the `(app)` route group and does not call `getSession()` itself — it only benefits from the proxy's cookie check.

Auth backend: an existing AWS Cognito User Pool (`app/lib/auth/cognito.ts`), env vars `COGNITO_REGION`/`COGNITO_CLIENT_ID`/`COGNITO_CLIENT_SECRET`, read lazily by `getConfig()` on the first real call (never at module scope — `next build` imports every route module while collecting page data, without the Cognito vars, and a module-level `requireEnv` breaks the build). Each exported function calls `getConfig()` before its `try`, so a missing variable throws a clear error at runtime instead of being swallowed by the `catch { return null }` blocks. Login uses the `USER_PASSWORD_AUTH` flow (`InitiateAuthCommand`). Self-registration lives at `/cadastro` (`SignUp` → email code → `ConfirmSignUp`), "forgot password" at `/esqueci-senha` (`ForgotPassword` → `ConfirmForgotPassword`), and a logged-in password change at `/conta` (`ChangePassword` with the access token); all three need self sign-up enabled in the pool and are public routes except `/conta`. Login catches `UserNotConfirmedException` as `UserNotConfirmedError` and links back to the confirmation step. The App Client has a client secret, so every Cognito call includes a `SECRET_HASH` (HMAC-SHA256 of `username + clientId`, keyed by the client secret). Two httpOnly cookies carry the session: `ACCESS_TOKEN_COOKIE` (the raw Cognito access token, `maxAge` = its own `ExpiresIn`) and `REFRESH_TOKEN_COOKIE` (JSON `{refreshToken, username}` — `username` comes from the access token's own `username` claim, decoded without verification since it's only used to compute the next `SECRET_HASH`, not to make an auth decision). `REFRESH_TOKEN_MAX_AGE_SECONDS` in `session-cookies.ts` is a guess at the pool's refresh-token validity (30 days) — keep it in sync if that setting changes in the Cognito console. Logout calls `GlobalSignOutCommand` (revokes server-side) before clearing cookies.

A user created in Cognito with a temporary password gets the `NEW_PASSWORD_REQUIRED` challenge on first sign-in instead of tokens — `signIn()` returns a `SignInResult` union (`{status: "success", tokens}` or `{status: "new_password_required", session}`) rather than throwing for that one challenge specifically (any other `ChallengeName` still throws `CognitoAuthError`, since this app only handles the one it needs). `app/login/page.tsx` renders a second form step from that `session` + the submitted email (round-tripped as hidden fields, since the flow spans two separate submits): new password + confirmation, posted back to the same `login()` action with a hidden `intent=new-password` field, which routes to `completeNewPassword()` (`RespondToAuthChallengeCommand`) instead of `InitiateAuthCommand`. Both paths converge on the same `completeLogin()` helper to set cookies and redirect.

### Routing: the `(app)` route group only exists for shared chrome

```
app/layout.tsx                                          "/" root layout, no auth
app/page.tsx                                             "/" — landing for visitors (app/components/landing/*), redirect to /simulados if getSession()
app/login/page.tsx, app/login/actions.ts                 "/login" (server actions: login, logout)
app/hub/page.tsx                                          "/hub" — just redirect("/simulados"), legacy path kept alive
app/exam/[slug]/page.tsx                                  "/exam/[slug]" — own getSession(), OUTSIDE (app) group (no app header)
app/historico/[exam]/page.tsx                            "/historico/[exam]" — read-only review of a saved exam, own getSession(), OUTSIDE (app)
app/historico/actions.ts                                 server action saveExam
app/(app)/historico/page.tsx                              "/historico" — the account's completed exams
app/(app)/layout.tsx                                      session gate + top header (logo, nav, theme toggle, logout) for everything below
app/(app)/certificacoes/page.tsx                          "/certificacoes" — provider index
app/(app)/certificacoes/[provider]/page.tsx               all certs for a provider, grouped by tier
app/(app)/simulados/page.tsx                              "/simulados" — table of every simulado, provider filter, in-progress banner
app/(app)/simulados/[provider]/page.tsx                   certs with a simulado, grouped by tier
app/(app)/simulados/[provider]/[certification]/page.tsx   simulado summary + "Configurar e iniciar" / "Sem simulados"
```

`app/(app)/layout.tsx` calls `getSession()` (redirecting to `/login` if absent) and renders the sticky header (`Logo`, `AppNav`, `ThemeToggle`, `LogoutButton`) above `PageTransition(children)`. Because it reads `cookies()` (via `getSession()`), **every route nested under it is forced into dynamic rendering** — there's no static prerendering possible there, so don't bother adding `generateStaticParams()` to the `[provider]`/`[certification]` pages; it'd be dead code (this was tried and reverted once already).

Pages use Next 16's typed route helpers (`PageProps<"/simulados/[provider]">`, `LayoutProps<"/">`, etc.) — ambient types generated into `.next/types/`, regenerated by `next dev`/`next build`/`next typegen`.

### Certification catalog vs. simulado data — two linked but separate models

`app/types/certification.ts` defines the catalog (`Certification { id, provider, code, title, tier, studyUrl, simuladoSlug? }`) — one entry per real-world AWS/GCP/Azure/GitHub exam, whether or not a question bank exists for it yet. `app/types/simulado.ts` defines the actual question bank (`Simulado { slug, title, examCode, level, questions, examQuestionCount, examDurationMinutes, passingScore? }`, `Question` discriminated union on `type: "single" | "multi" | "order" | "match"`). A `Certification.simuladoSlug` is the only link between the two. The question banks live in DynamoDB (table `aws-approve-simulados`, PK `simuladoSlug`, SK `META` or `Q#0001`...), read through `getSimuladoMeta()` / `getSimuladoBySlug()` in `app/lib/dynamodb/simulados.ts` (async, config from `DYNAMODB_REGION`, `DYNAMODB_TABLE`, `DYNAMODB_ACCESS_KEY_ID`, `DYNAMODB_SECRET_ACCESS_KEY`, read lazily). The old in-code banks (`app/_data/simulado_*.ts` + `index.ts`) are only kept on the git branch `provas/codigo`; load them into the table with `bun run seed:dynamodb <path to that _data/index.ts> [slug]` (uses the AWS CLI credentials, not the app's read-only keys).

Catalog data lives in `app/_data/certifications/{aws,gcp,azure,github}.ts` (hand-maintained, sourced against official exam-guide pages — see the "Verificado em ..." header comments before assuming a list is current) and is flattened/ordered by `app/_data/certifications/index.ts` (`PROVIDER_ORDER = ["aws","gcp","azure","github"]`). All catalog querying goes through the pure functions in `app/lib/certifications/catalog.ts` — `sortByDifficulty` (tier rank via `app/lib/certifications/tier-order.ts`'s `TIER_ORDER`, then pt-BR title, then id), `certificationsForProvider`, `simuladosForProvider` (only certs that set a `simuladoSlug`; the catalog does not check that the bank exists in DynamoDB), `findCertification(provider, id)` (matches on **both**, so a cert from one provider 404s under another provider's URL), `groupByTier`, `countsForProvider`. `app/lib/certifications/catalog.test.ts` locks down real invariants (e.g. the exact AWS simulado list/order) — update it deliberately, not reflexively, when the data changes.

### Exam history: saved per account in DynamoDB

When an attempt finishes, `ExamRunner` calls the `saveExam` server action (passed as a prop from `app/exam/[slug]/page.tsx`, so tests can mock it) through `app/hooks/use-save-exam.ts`; the results screen shows saving/saved/failed and offers a retry. The action never trusts the client's score: `buildSavedExam()` (`app/lib/exam/saved-exam.ts`) validates the answers against the bank and grades them again. Items live in the table `aws-approve-historico` (override with `DYNAMODB_HISTORY_TABLE`), PK `userId` (Cognito `sub`), SK `id` (`<startedAt in ms>-<slug>`, so retries overwrite instead of duplicating). The app's keys need `PutItem`, `GetItem` and `Query` on it. Answers are stored by question id, and `restoreAnswers()` drops questions that left the bank or no longer fit. If the table can't be read, `getBestScores()` returns `{}` and only `/historico` shows an error.

### Exam engine: client-only, localStorage-keyed by slug (not by attempt)

The in-progress attempt exists only in the browser. `app/lib/storage/attempt-storage.ts` keys everything by `simuladoSlug` alone — `aws-approve:attempt:${slug}` (in-progress) and `aws-approve:history:${slug}` (completed results). `app/lib/exam/build-attempt.ts`'s `buildAttempt()` picks/shuffles questions per `ExamConfig` and builds parallel `order`/`states` arrays; `app/lib/exam/grading.ts`'s `gradeQuestion()` handles all four question types (set-equality for single/multi, positional match for order/match). With `ExamConfig.excludeMatchAndOrder` on, `buildAttempt()` drops `match` and `order` questions *before* `selectQuestions()`, so in `official` mode the exam gets `min(examQuestionCount, remaining questions)`. `ExamIntro` only shows that toggle ("Sem questões de correspondência/ordenação") when `countMatchAndOrderQuestions()` finds any in the bank (today only SCS) and shows the count that will be removed; the "Simular prova real" preset leaves it as the user set it.

`ExamRunner` moves through four phases: `intro` → `running` → `results` → `review`. Only `running` persists the attempt to localStorage. `review` (opened from the results screen by "Revisar respostas" or a row's "Abrir", rendered by the same component used by `/historico/[exam]`, `app/components/exam/exam-review.tsx`) is read-only and in-memory: it is lost on reload and can never recreate an in-progress attempt or record a second result. Grading normally happens once, in `gradeAttempt()`, when the attempt finishes. With `ExamConfig.immediateFeedback` on, "Confirmar resposta" instead calls `confirmQuestion()` (`grading.ts`), which sets `QuestionState.locked` and `correct` through the same `gradeQuestion()`, so a confirmed question cannot end up with a different result in the final score. Revealing the correct answer and locking the question are one prop, `revealAnswer`, shared by `options-question.tsx` and `pool-slot.tsx` (used by `order-question.tsx` and `match-question.tsx`): it is `state.locked` while running and always `true` in review. `loadInProgressAttempt()` defaults `config.immediateFeedback`, `config.excludeMatchAndOrder` and `states[].locked` to `false` for attempts saved before those fields existed, so keep that normalization when adding new fields to `Attempt`.

**Gotcha**: `app/exam/[slug]/page.tsx` has no attempt-id in its URL. `app/components/exam/exam-runner.tsx` unconditionally checks `localStorage` for an in-progress attempt on mount and resumes it if found — landing on `/exam/[slug]` from *anywhere* (bookmark, back button, a stray link) silently resumes whatever's in progress rather than starting fresh. This is why, apart from the "Continuar a prova" banner on `/simulados` (which wants exactly that resume), nothing else in the app links to `/exam/[slug]` directly — everything routes through `/simulados/[provider]/[certification]` (`app/components/simulados/simulado-summary.tsx`) first, which is the only place that starts a fresh attempt. If you add a new entry point into the exam, route it through the summary page, not straight to `/exam/[slug]`.

### Question-bank extraction scripts are one-shot, not a repeatable build step

`app/scripts/extract-*.ts` (currently `dop-c02`, `dva-c02`, `sap-c02`, `scs-c03`) each parse a scraped source text file at the **repo root** (or `public/`) — these loose source files were never moved into `app/`, only the folders were — into a generated `app/_data/simulado_*.ts` module. **Some of those source files have already been deleted after generation** (e.g. `scs-c03`'s and `sap-c02`'s sources are gone) — don't assume re-running an existing script works; check the source file exists first. To add a new simulado: write/adapt an extraction script following this pattern, register the generated module's export in an `app/_data/index.ts` `simulados` array (kept on branch `provas/codigo`), run `bun run seed:dynamodb` on it, and set `simuladoSlug` on the matching entry in `app/_data/certifications/{provider}.ts`. There's no auto-discovery — every step is manual, including updating `app/lib/certifications/catalog.test.ts`'s hardcoded expectations if they cover the provider you touched.

### UI conventions

shadcn config (`components.json`): style `base-nova`, RSC on, icon library `lucide`, aliases `@/components`, `@/lib/utils`, `@/components/ui`, `@/lib`, `@/hooks` (these alias strings didn't need to change when the folders moved under `app/` — only the `@/*` → `./app/*` mapping in `tsconfig.json` did). Prefer `useSyncExternalStore` over `useEffect` + `setState` for reading browser-only state (see `app/hooks/use-best-score.ts`) — not enforced by a custom lint rule, just the established idiom in this codebase.

**Visual system ("Gabarito")**: the UI is modelled on an answer sheet. One typeface (Schibsted Grotesk; JetBrains Mono only for code), pen blue `--primary` for what the user marks, form red `--form` for printed labels, pink `--border` rules, `--secondary` as the tint. Prefer ruled lists and tables over cards. Both themes come from the tokens in `app/globals.css`, so never hard-code colors. `ThemeToggle` is in every header, including `ExamTopbar`.

**Exam layout**: `ExamWorkspace` puts the question on the left and `AnswerSheet` on the right; below `lg` the sheet is toggled by "Painel de questões".

**Gotcha (width)**: `<body>` in `app/layout.tsx` is `flex flex-col`, so a child with `mx-auto max-w-*` and no `w-full` shrinks to its content instead of filling the cap. Keep `w-full` on any new wrapper, otherwise the question changes width from one to the next.
