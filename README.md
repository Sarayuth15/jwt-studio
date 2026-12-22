# JWT Studio – Professional JWT Developer Toolkit

JWT Studio is a privacy-first web app for software engineers who work with **JSON Web Tokens**.
Decode, inspect, sign, verify, validate, generate and compare JWTs – with real cryptography and
with security guardrails that keep **decoding**, **claim validation** and **signature
verification** clearly separate.

> JWT Studio processes tokens locally in your browser. Do not paste production credentials or
> sensitive tokens into untrusted environments.

There is no backend, no API route, no database, no analytics and no CDN. Every page is
statically prerendered; all JWT work runs in the browser through the Web Crypto API (via
[`jose`](https://github.com/panva/jose)).

---

## Features

| Route        | Tool                   | Highlights                                                                                                                                                                   |
| ------------ | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`          | Landing page           | Overview, token anatomy, privacy notice                                                                                                                                      |
| `/dashboard` | Dashboard              | All tools, quick start (paste once, use everywhere – kept in memory only)                                                                                                    |
| `/decoder`   | JWT Decoder            | Live decoding, colour-coded segments, highlighted JSON, copy header/payload/signature/all, token length & structure, structural checks, graceful errors, `Bearer ` stripping |
| `/inspector` | JWT Inspector          | `alg`, `typ`, `kid`, `iss`, `sub`, `aud`, `iat`, `nbf`, `exp`, `jti`; Unix / UTC / local time; expired / not-yet-valid / active; live countdown; missing important claims    |
| `/encoder`   | JWT Encoder            | Monaco JSON editors for header and payload, registered-claims helper, 13 algorithms, HMAC secret or private key, in-browser test key-pair generation                         |
| `/verify`    | Signature Verification | HMAC secret or public key (SPKI PEM, X.509, JWK, JWKS), explicit allowed-algorithm list, issuer/audience checks, algorithm/key mismatch detection                            |
| `/claims`    | Claims Validator       | `exp`, `nbf`, `iat`, `iss`, `aud`, `sub`, `jti`; expected values, required claims, clock tolerance, max age; structure → claims → signature shown as separate steps          |
| `/generator` | JWT Generator          | Templates (access, refresh, ID, service), custom claims, header `typ`/`kid`, expiry presets, copy, download `.txt`, “Verify with this key”                                   |
| `/compare`   | JWT Compare            | Added / removed / changed claims, algorithm, expiration and signature comparison – without implying equivalence                                                              |
| `/history`   | Token History          | Off by default, explicit consent, stores JWT strings only, delete-one, clear-all, disable                                                                                    |
| `/learn`     | Learning Center        | JWT basics, Base64URL, signing vs encryption, access vs refresh tokens, claims, algorithms, common mistakes                                                                  |
| `/settings`  | Settings               | Light/dark/system theme, clock tolerance, default lifetime, default allowed algorithms, clear local data                                                                     |
| `/about`     | About                  | Privacy model, security design, limitations                                                                                                                                  |

**Supported algorithms:** HS256, HS384, HS512, RS256, RS384, RS512, PS256, PS384, PS512, ES256,
ES384, ES512, EdDSA (Ed25519). `alg: none` is never accepted.

**UX:** responsive sidebar layout with a mobile menu, dark/light/system theme, keyboard-accessible
Radix primitives, skip link, toasts, loading/empty/error states, reduced-motion support.

## Technology stack

- **Next.js 16** (App Router, Turbopack, Cache Components) · **React 19** · **TypeScript** (strict + `noUncheckedIndexedAccess`)
- **Tailwind CSS v4** · **shadcn/ui** components (Radix UI + `class-variance-authority`) · **Lucide React** · **sonner** (toasts) · **next-themes**
- **Monaco Editor** (`@monaco-editor/react`, self-hosted) for JSON editing
- **jose** for all JWS signing/verification and key handling · **Zod** for input validation
- **Vitest** (unit) · **Playwright** (E2E) · **ESLint** · **Prettier**
- **npm** as the package manager

> shadcn/ui is a copy-in component collection, so its components live in `src/components/ui`
> (the same code the shadcn CLI would generate, adapted to this design system).

## Getting started

Requirements: **Node.js ≥ 20.9** (Node 22 LTS recommended, see `.nvmrc`) and npm.

```bash
npm install          # also copies Monaco into public/monaco (postinstall)
npm run dev          # http://localhost:3000
```

No environment variables are required, so there is no `.env.example`.

### Development commands

| Command                    | Description                                                    |
| -------------------------- | -------------------------------------------------------------- |
| `npm run dev`              | Start the dev server                                           |
| `npm run build`            | Production build                                               |
| `npm start`                | Serve the production build                                     |
| `npm run lint`             | ESLint (Next.js core-web-vitals + TypeScript rules)            |
| `npm run typecheck`        | `next typegen && tsc --noEmit`                                 |
| `npm run format`           | Prettier (with Tailwind class sorting)                         |
| `npm run format:check`     | Check formatting                                               |
| `npm test`                 | Vitest unit tests                                              |
| `npm run test:coverage`    | Unit tests with V8 coverage for `src/lib`                      |
| `npm run test:e2e`         | Playwright E2E tests (builds and starts the app automatically) |
| `npm run samples:generate` | Regenerate the sample tokens                                   |
| `npm run check`            | lint + typecheck + unit tests + build                          |

### Production build

```bash
npm run build
npm start            # serves .next on port 3000
```

All routes are prerendered as static content.

## Languages

The interface is available in **English** and **Khmer (ខ្មែរ)**. Switch with the button next to the
theme toggle or in Settings. The first visit follows the browser language; the choice is stored in
`localStorage` (`jwt-studio:locale:v1`). Switching happens in place, so tokens and keys in memory
are kept. URLs are the same for both languages, and the prerendered HTML and metadata are English.

- English source strings are the message ids. `src/lib/i18n/km.ts` maps each one to Khmer, and
  using an untranslated string in `t("…")`, `msg("…")` or `<T id="…" />` is a type error.
- Code in `src/lib/jwt` returns `Message` objects instead of text, so visible results follow a
  language switch.
- Keep `{placeholders}` and inline tags such as `<code>` in translations (unit-tested).
- Token contents, claim names, algorithm names, Monaco's own menus and the JavaScript engine's JSON
  syntax-error details are not translated.

## Testing

```bash
npm test                              # 126 unit tests
npx playwright install chromium       # once, downloads the test browser
npm run test:e2e                      # 35 E2E tests (desktop Chrome + Pixel 7 for navigation)
```

- E2E tests run against a **production build** (`next build` + `next start` on port 3100) so the
  real Content-Security-Policy is exercised. Set `E2E_SKIP_BUILD=1` to reuse an existing build.
- To use an already installed Chrome instead of downloading one:
  `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/google-chrome npm run test:e2e`.
- Every E2E test fails automatically if the page makes **any request to a non-local origin** or
  throws an uncaught error (see `tests/e2e/fixtures.ts`).

**Unit tests cover:** Base64URL, decoding/parsing, malformed and oversized input, structural
checks, expiration and time-window calculation, claims validation, token comparison, encoding
for all 13 algorithms, HMAC verification, asymmetric verification (SPKI, JWK, JWKS), `alg: none`,
unsupported algorithms, allow-list enforcement, algorithm-confusion protection, private-key
rejection, history storage rules, settings sanitisation, the sample tokens and the Khmer catalogue.

**E2E tests cover:** dashboard and sidebar/mobile navigation, decoding a valid JWT, invalid JWT
handling, inspector, generating HS256 and ES256 tokens, verifying a valid signature, rejecting an
invalid signature / wrong secret / `alg: none` / public-key-as-HMAC, expired-token validation,
comparing tokens, enabling/disabling/clearing history, security headers, and that secrets never
reach browser storage, plus switching to Khmer and the Khmer version of every page.

## Project structure

```
src/
  app/
    layout.tsx               Root layout (theme, toasts, skip link)
    page.tsx                 Landing page  (/)
    not-found.tsx
    (studio)/                Sidebar layout for all tools
      layout.tsx
      dashboard/ decoder/ inspector/ encoder/ verify/ claims/
      generator/ compare/ history/ learn/ settings/ about/
  components/
    ui/                      shadcn/ui primitives (button, card, dialog, tabs, …)
    layout/                  Sidebar, mobile menu, theme and language toggles, privacy notice
    i18n/                    <T> text component, <html lang>/title sync
    jwt/                     Token input, JSON viewer, Monaco editor, key inputs, status badges…
  features/                  One client module per tool (decoder, verify, generator, …)
  lib/
    jwt/
      base64url.ts           Strict Base64URL encode/decode
      parse.ts               Token parsing / decoding + structural checks
      encode.ts              Signing (jose CompactSign) + claim builders
      verify.ts              Signature verification with allow-list enforcement
      claims.ts              Registered-claims validation
      inspect.ts             Inspector model
      compare.ts             Token diff
      keys.ts                Key import/generation (PEM, JWK, JWKS, HMAC secrets)
      algorithms.ts          Algorithm catalogue
      schemas.ts             Zod schemas
      time.ts                NumericDate formatting
      samples.ts             Sample tokens (+ samples.data.json)
    i18n/                    Khmer catalogue, message formatting, language preference
    storage/                 History (opt-in) and settings in localStorage
  hooks/                     useNow (SSR-safe clock), useSettings/useHistory, useCopy, useI18n
  providers/                 Theme/toast providers, in-memory workspace
  types/                     Shared TypeScript types
tests/
  unit/                      Vitest
  e2e/                       Playwright
samples/                     Sample JWTs (JSON) + documentation
scripts/                     copy-monaco.mjs, generate-samples.mjs
```

## Deployment (Vercel)

1. Push the project to a Git repository and import it in Vercel (framework preset: **Next.js**).
2. Build command `npm run build`, install command `npm install`, output handled automatically.
3. No environment variables are needed.

Or with the CLI: `npx vercel` (preview) / `npx vercel --prod`.

Notes:

- `postinstall`/`prebuild` copy Monaco's prebuilt files into `public/monaco` (~18 MB of static
  assets, served from the same origin). The folder is generated and git-ignored.
- Security headers (CSP, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, …) are set
  in `next.config.ts` and apply on Vercel and on `next start`.
- Web Crypto requires a **secure context** (HTTPS or `localhost`). Vercel serves HTTPS, so
  signing and verification work in production. Over plain HTTP on a LAN IP, browsers disable
  `crypto.subtle` and cryptographic features will not work.
- Any static host works too, as long as it sends the headers from `next.config.ts` (or `next start` is used).
- Next.js collects anonymous build telemetry; disable it with `NEXT_TELEMETRY_DISABLED=1`. This
  concerns the build tool only, not the running app.

## Security and privacy

- **Local only.** No server-side code processes tokens. A Content-Security-Policy with
  `connect-src 'self'` makes the browser block requests to other origins, and the E2E suite
  fails on any non-local request.
- **No persistence of secrets.** HMAC secrets and private keys live only in React state for the
  current tab. They are never written to localStorage, sessionStorage, IndexedDB, cookies, URLs or
  downloaded files. Inputs ask password managers not to capture them.
- **History is opt-in.** Disabled by default; explicit consent dialog; stores only decodable JWT
  strings (anything else is refused); delete-one, clear-all and disable (which deletes all).
- **Verification rules:** explicit allowed-algorithm list (the token's `alg` is never trusted on
  its own, and jose enforces the list again); `alg: none` always rejected; unsupported algorithms
  rejected; key type must match the algorithm family, so a public key can never be used as an
  HMAC secret (algorithm confusion); private keys are refused for verification; decoding is never
  reported as verification; a valid signature is explicitly not treated as authorization.
- **Signing rules:** header `alg` must match the chosen algorithm; `none`, `crit`, `b64`, `jku`
  and `x5u` are rejected; registered claim types are validated with Zod; short HMAC secrets
  (below RFC 7518 minimums) produce a warning.
- **Safe errors.** Error messages never echo token contents or key material; jose errors are
  mapped to fixed messages. ESLint forbids `console.log`.
- **No arbitrary code execution.** No `eval`, no `dangerouslySetInnerHTML`; JSON highlighting is
  rendered as React text nodes.
- **Remote keys are never fetched** (`jku`, `x5u`, remote JWKS URLs); embedded `jwk` headers are
  flagged.

## Known limitations

- **JWE** (encrypted, 5-segment) tokens are detected but not decrypted.
- **Remote JWKS** URLs are intentionally not fetched – paste the JWKS JSON instead.
- **PKCS#1 / SEC1 PEM** (`BEGIN RSA PRIVATE KEY`, `BEGIN EC PRIVATE KEY`, `BEGIN RSA PUBLIC KEY`)
  and encrypted private keys are not supported – convert to PKCS#8 / SPKI (the error shows the
  `openssl` command).
- **EdDSA** means Ed25519 and needs a browser with Web Crypto Ed25519 support (current Chrome,
  Edge, Firefox and Safari). Ed448 is not supported.
- **Replay/revocation** (`jti` tracking) requires server-side state and is out of scope.
- The CSP allows `'unsafe-inline'` scripts because Next.js injects inline bootstrap scripts and
  the pages are statically prerendered (a nonce would force dynamic rendering).
- `npm audit` reports a DOMPurify advisory (`SAFE_FOR_TEMPLATES` bypass) that is **bundled inside
  `monaco-editor`** and cannot be overridden with npm `overrides`. JWT Studio does not use that
  DOMPurify mode, disables Monaco hovers (the markdown path that uses DOMPurify) and never loads
  remote content into the editor. Re-check when a newer Monaco release is available.
- History tokens are stored **unencrypted** in localStorage – that is why the feature is opt-in.
- A browser tab is not a key-management system. Use test keys only.

## Sample data

See [`samples/README.md`](samples/README.md). Six HS256 tokens (valid, expired, custom claims,
invalid signature, missing optional claims, `alg: none`) signed with a **public, test-only
secret** and fictional data. No private keys are shipped; asymmetric test keys are generated in
the browser on demand.
