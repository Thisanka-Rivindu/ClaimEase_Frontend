# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

ClaimEase frontend: a React app for Sri Lankan vehicle insurance claims, from accident report to payment. There are six roles: policyholder, assessor, garage, claims officer, claims manager and admin. All money is in LKR.

This repo is one of three sibling folders under `c:\Users\Asus\Desktop\projects\`:
- `ClaimEase_Frontend/`: this repo (React 19 + Vite, plain JavaScript/JSX, no TypeScript).
- `clamEase_Backend/`: the Spring Boot REST API (it has its own CLAUDE.md).
- `Docs/`: the source of truth for requirements and design.
  - `Docs/spec.md`: features, claim statuses, roles, data model, API endpoint list, the two AI features.
  - `Docs/architecture.md`: the folder structure and conventions for frontend and backend.

Read the relevant parts of both documents before building a feature.

**Current state:**
- Built: theme, layouts, routing with role guards, Axios instance with token refresh, login/logout, role home pages, policies (admin list, form and CSV import; policyholder's own policies), users (admin list and form) and the change password page.
- Not built yet: every other business page (claims...) and the PWA setup.
- `ProtectedRoute` sends users with `mustChangePassword` to the change password page. Show temporary passwords with `TemporaryPasswordModal`.
- To add a page: add its path to `constants/routePaths.js`, its lazy route to `ROLE_PAGES` in `routes/AppRoutes.jsx`, and its menu entry to `constants/menuItems.js` (also shown on the home page).
- Load page data with `useApi(useCallback(...))`, and show `LoadError` with a retry when it fails.
- Forms: use the `Formik*` fields in `components/forms/`. Pass backend field errors through `toFormikErrors`. Use `ReasonModal` for actions that need a reason.
- API errors reject with `{ status, code, message, errors }`. The message is shown automatically; pass `skipErrorMessage: true` in the request config to show it yourself.
- Brand colours are set in both `src/theme.js` (AntD) and `src/styles/index.css` (Tailwind). Keep them in step.

## Git workflow (applies to this repo and the backend repo)

- Branches: `main` is the release branch and `Development` is the integration branch (capital D).
- Every new feature gets its own branch created from `Development`, named `feat/<feature_name>`. Examples: `feat/claim_reporting`, `feat/login_page`. Update `Development` before branching.
- Keep a clean, readable commit history in **both** repos:
  - small commits that each do one thing,
  - messages in the form `<type>: <what changed>`, where type is one of `feat`, `fix`, `refactor`, `docs`, `test`, `chore`. Example: `feat: add report accident page`.
  - no "wip"/"update" commits.
- When a feature spans both repos, use the same `feat/<feature_name>` branch name in each.
- Never commit directly to `main` or `Development`.

## Commands

- `npm run dev`: Vite dev server on http://localhost:5173. The backend runs on :8080.
- `npm run build`: production build to `dist/`.
- `npm run lint`: ESLint. Uses the flat config with JS recommended, react-hooks and react-refresh rules for `**/*.{js,jsx}`.
- `npm run preview`: serve the built `dist/`.
- `npm test`: Vitest + React Testing Library. Use `fakeBackend` from `src/test/fakeBackend.js` to answer API calls.

## UI/UX standard

Build every page with a modern, clean UI and UX, not a basic admin-template look:
- **Layout:** a consistent AntD theme (brand tokens in `ConfigProvider`), generous spacing and clear visual hierarchy.
- **Data states:**
  - skeleton loaders (AntD `Skeleton`) instead of blank screens,
  - helpful empty states,
  - inline Formik validation messages,
  - toast feedback (`message`/`notification`) after every action.
- **Mobile:** responsive and mobile-first for policyholder and assessor pages: large tap targets, step-by-step wizards (AntD `Steps`) for long forms, camera and GPS capture.
- **Status:** claim status shown with coloured tags and a timeline. Dashboards use cards and charts.
- **Accessibility:** labels on every input, good colour contrast, keyboard navigation, and confirmation modals for destructive or decision actions.

## Currency

All amounts are Sri Lankan Rupees. Wherever money appears in the UI (tables, cards, forms, charts, exports), show it with the **`Rs.`** prefix, for example `Rs. 1,250,000.00`. Use the shared `formatLkr` util / `MoneyText` component. Never use `LKR`, `$` or a bare number. Money inputs show `Rs.` as the AntD `InputNumber` prefix. The API sends plain numbers (fields end in `Lkr`).

## Architecture (target, from Docs/architecture.md)

- **API calls:**
  - All backend calls go through `src/api/`: one Axios instance (`axiosInstance.js`) plus one `<module>Api.js` file per backend area.
  - Pages call these functions and never call Axios directly.
  - The base URL comes from `VITE_API_BASE_URL` (dev: `http://localhost:8080/api/v1`).
  - The interceptors add the `Bearer` JWT, retry once through `/auth/refresh` on a 401, and show the backend `message` with AntD `message.error`.
- **Backend response shape:** `{ success, message, data, timestamp }`. Paged lists put `{ content, page, size, totalElements, totalPages }` in `data`. Errors are `{ success:false, status, error, message, errors: {field: msg}, path }`; the `errors` map is fed into Formik `setErrors`.
- **Pages vs components:**
  - Pages: `src/pages/<role>/<Name>Page.jsx`. One page per route; pages load their own data.
  - Reusable components: `src/components/{common,forms,layout,claim,map,chat}`. They take data by props and don't call the API.
- **Auth and routing:**
  - Auth state (user, role, tokens) lives only in `AuthContext`, with tokens in localStorage. All other data is fetched per page; there is no global store.
  - Routes are guarded by `ProtectedRoute` and `RoleRoute`, with URL prefixes `/policyholder`, `/assessor`, `/garage`, `/officer`, `/manager`, `/admin`.
  - The backend enforces roles and ownership too.
- **Forms:**
  - Formik + Yup, with schemas in `src/validation/`.
  - AntD inputs are wrapped as `Formik*` components that map errors to `Form.Item` `validateStatus`/`help`.
  - Sri Lankan formats (NIC old `9 digits + V/X` or new 12 digits, `07XXXXXXXX` phone, vehicle registration number, LKR amounts) are shared rules in `validation/commonRules.js`.
- **Styling:**
  - Ant Design components first. Tailwind only for layout, spacing and small tweaks.
  - Tailwind preflight must not override AntD (turn preflight off, or use CSS layers).
  - Theme tokens are set once in AntD `ConfigProvider`.
- **Mobile:** policyholder and assessor screens must work on phones (360 px and up), because the app is used as a PWA with the camera and GPS.
- **Secrets:** only `VITE_*` env vars reach the browser. API keys (Claude, Notify.lk) live in the backend only.

## Domain rules that affect UI code

- **Hidden from policyholders:** suspicion scores and flags must never appear in policyholder screens. A flagged claim shows as "Under review".
- **Rejections:** a rejected claim must show the rejection reason to the policyholder.
- **Reasons required:** every decision, override or approval form requires a reason field (it is audited).
- **AI document reading:** AI-read document fields show a confidence level. LOW-confidence fields need officer confirmation.
