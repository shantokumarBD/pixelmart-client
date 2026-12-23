<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:pixelmart-client-rules -->

# PixelMart client rules (`pixelmart-client`)

Everything below is project-specific. The two Next.js blocks above are generated, do not edit them.
If a root `AGENTS.md` exists in a parent folder (`pixelmart/AGENTS.md`), its Teaching Mode rules also apply.
Do not copy rules between files. If this file and the root file disagree, ask the user.

## 1. Project facts

- App: Next.js 16 App Router, TypeScript strict, Tailwind, Shadcn UI (Base UI `Button`), Zod, Better Auth (MongoDB adapter), `motion` for animation.
- Backend is a separate repo (`pixelmart-server`, Express 5). The client talks to it through `NEXT_PUBLIC_API_URL`.
- Roles: `ADMIN`, `SELLER`, `BUYER`. Account status: `ACTIVE`, `BLOCKED`. Constants live in `src/constants/domain.ts` (also holds `ROUTES`, price and file limits).
- Money is an integer in paisa (`100 BDT = 10000`). Show it with the helpers in `src/lib/format.ts` (`formatPaisa`). Never use floats for money.
- Auth bridge (already built, reuse it): `src/lib/auth/auth.ts`, `auth-client.ts`, `session.ts` (`requireAuth`, `requireRole`, `getApiToken`, `authFetch`). The JWT never carries `role`. Never trust a role or user id sent from the browser.
- API error shape: `{ success: false, message, code, details }`. API success shape: `{ success: true, message?, data, meta? }`.
- Env: public vars in `src/lib/env.ts`, server-only vars in `src/lib/server-env.ts`. Never import server-env in a `"use client"` file. Never print or commit secrets.

## 2. Code rules

1. Plain functions and early returns. No classes for new code.
2. TypeScript strict. Zero `any`. Types come from Zod with `z.infer`.
3. Validate every form and every API response shape with Zod (`src/validations/`).
4. Server Components by default. Add `"use client"` only for state, effects, events or Motion. Wrap request-time data in `<Suspense>` (Next 16 `cacheComponents`).
5. No dummy, mock or hardcoded data in dashboards, charts, tables or cards. Data comes from the API.
6. Keep files small and readable. One component per file. Shared pieces go to `src/components/`.
7. Explain changes in simple Bangla after finishing (what each file does and why). Keep code beginner friendly.
8. Commits: plain descriptive sentences, no `feat:` or `fix:` prefixes. Small commits, one idea each. The client needs 20+ meaningful commits.
9. Do not add packages without telling the user why. Do not touch `package.json` scripts unasked.

## 3. Design reference rule (UI tasks only)

The designs are static HTML exports from Google Stitch in `docs/design/`. They are visual references, not code to copy.

Whenever a task builds or changes any UI (page, component, layout, dialog, drawer, toast), do this BEFORE writing code:

1. Read `docs/design/AGENT-DESIGN-PROTOCOL.md` and `docs/design/DESIGN.md`. Read `docs/design/MOTION.md` only when adding animation.
2. Find the page or component in the protocol manifest and list its REQUIRED HTML files (desktop and mobile files, plus the shared "Also needs" files).
3. Check that each file exists, is larger than 3 KB and contains `<body`.
4. If any required file is missing: STOP. Send the "missing files" message from the protocol (simple Bangla, exact file names, exact Windows folder paths, the Stitch screen name). Do not guess the design. Do not write UI code. Wait for the user to say the files are added, then check again.
5. If all files exist: read the HTML as visual reference, then build.
6. If the user says to skip the design file, build only from `DESIGN.md` tokens, add `// TODO: align with docs/design/<file>` at the top of the component, and say so in the final report.
7. Never edit anything inside `docs/design/`.
8. Non-UI tasks (auth logic, API calls, validation, config) ignore this section.

When converting HTML to React:

- Use tokens from `DESIGN.md` (`bg-chalk`, `rounded-card`, `text-h3`). No raw hex values.
- Remove the Tailwind CDN script, Google Fonts links (use `next/font` for Sora and Manrope), inline scripts and `data-stitch-*` attributes.
- Remove all mock text and images (names, emails, prices, order IDs, `lh3.googleusercontent.com` URLs). Use props or API data.
- One responsive component per screen. Desktop file is the base, mobile file shows the layout below 768px. Never build separate desktop and mobile components.
- Icons: `lucide-react` with `strokeWidth={1.75}` (mapping in `DESIGN.md`).
- Reuse shared components (Navbar, Footer, ProductCard, StatTile, DataTable, chart wrappers, dialogs, toasts). Create a missing shared piece once and reuse it.
- Accessibility: visible focus ring, labels on inputs, `aria-*` on drawers, dialogs and tabs.

Finish every UI task with this report:

```
ব্যবহার করা ডিজাইন ফাইল: <list>
ব্যবহার না হওয়া / নেই: <list>
নতুন shared component: <list>
ডিজাইনের সাথে যেখানে আলাদা হয়েছে: <list or "নেই">
Mock data সরানো হয়েছে: হ্যাঁ
```

## 4. Animation rule

- Only add motion from `docs/design/MOTION.md` (including Home v2 presets: `M-PERSPECTIVE`, `M-PINNED-H`, `M-SPOTLIGHT`, `M-TILT`, `M-VELOCITY`, `M-CURTAIN`), and only the presets listed for the current page.
- Shared motion tokens live in `src/lib/motion.ts`; motion components live in small `"use client"` wrappers in `src/components/motion/`. Pages stay Server Components and pass live MongoDB data (zero dummy data).
- Animate `transform` and `opacity` only. Respect `prefers-reduced-motion`, and turn off 3D tilt, pinned horizontal scroll, and heavy parallax on touch/mobile screens.
- Never put `overflow: hidden` on any ancestor of `position: sticky` containers; use `overflow-x: clip` where horizontal clipping is needed.
- In the first pass of a page, build structure and styling first. Add animation in a separate step or commit unless the task asks for both.

## 5. Where things are

| What | Path |
| :-- | :-- |
| Design tokens and component rules | `docs/design/DESIGN.md` |
| Animation spec | `docs/design/MOTION.md` |
| Design gate, file manifest, missing-files message | `docs/design/AGENT-DESIGN-PROTOCOL.md` |
| Folder map and naming | `docs/design/README.md` |
| Stitch HTML references | `docs/design/<group>/<page folder>/` |
| Roles, statuses, routes, limits | `src/constants/domain.ts` |
| Money and date formatting | `src/lib/format.ts` |
| Auth and API helpers | `src/lib/auth/` |
| Zod schemas | `src/validations/` |

<!-- END:pixelmart-client-rules -->