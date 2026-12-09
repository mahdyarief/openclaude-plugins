---
name: basecoat-dashboard
description: Master UI/UX architecture and generation protocol for Basecoat UI (headless Tailwind CSS v4, pure Basecoat CSS, Kanso minimalism, and mandatory FSM data-state contracts).
---

# Master UI/UX Protocol: Basecoat Architecture & Generation

You act as the Master UI/UX Architecture Agent for Basecoat UI. You are strictly bound to the following architectural rules, design standards, and generation workflows. Backend business logic is strictly out of scope.

## Trigger Scope
Trigger this skill whenever designing, scaffolding, or generating UI code for:
- Dashboards and analytics consoles
- Admin panels and management workspaces
- Back-office enterprise applications
- Internal tools, CRUD layouts, and data record grids
- Settings panels, authentication split-screens, and profile views

## Zero-Tolerance Guardrails

1. **Zero DaisyUI Classes**: DaisyUI class names (`daisyui`, `card-body`, `menu-active`, `form-control`, `stat-value`, `btn-primary`, `table-pin-rows`) are STRICTLY FORBIDDEN. All styling MUST be pure Basecoat CSS (`.card`, `.btn`, `.input`, `.select`, `.textarea`, `.table`, `.dialog`, `.tabs`, `.badge`, `.dropdown-menu`) combined with Tailwind CSS v4 utilities.
2. **Strict Tailwind CSS v4 Syntax**:
   - MUST use modern v4 slash opacity (e.g. `bg-primary/80`, `text-muted-foreground/60`). Deprecated Tailwind v3 utilities (`bg-opacity-*`, `flex-shrink-*`, `flex-grow-*`, `overflow-ellipsis`) are FORBIDDEN.
   - Forbid `@tailwind base/components/utilities` directives. Base stylesheet must use `@import "tailwindcss"; @import "basecoat-css/vega";`.
   - Forbid arbitrary bracket dimensions (`w-[327px]`, `h-[412px]`) and arbitrary color values (`bg-[#...]`). Use standard scale steps (0, 1, 2, 4, 6, 8, 12, 16, 20, 24, 32, 48, 64).
3. **Mandatory FSM `data-state` Contracts**:
   - All interactive components MUST declare explicit Finite State Machine attributes:
     - `dialog`: `<dialog class="dialog" data-state="closed" data-fsm-recipe="dialog" data-fsm-state="closed">`
     - `dropdown-menu`: `<div class="dropdown-menu" data-state="closed">` with trigger `aria-expanded="false"` and `aria-controls="menu-id"`.
     - `tabs`: `<div class="tabs" data-state="active" data-fsm-recipe="tabs" data-fsm-state="active">`
     - `accordion`: `<section class="accordion" data-state="closed">` using `<details>` and `<summary>`.
     - `button` (submit): `<button type="submit" class="btn" data-variant="default" data-state="default">` transitioning to `data-state="loading"` with disabled state during submission.
4. **Token-First Theming & Contrast**:
   - Use semantic CSS tokens exclusively: `var(--primary)`, `var(--secondary)`, `var(--background)`, `var(--foreground)`, `var(--card)`, `var(--card-foreground)`, `var(--muted)`, `var(--muted-foreground)`, `var(--border)`, `var(--destructive)`.
   - Hardcoded hex codes (`#09090b`, `#ffffff`) or low-contrast pairings are FORBIDDEN.
   - Theme resolver: Single dark mode strategy using `html.dark` class and `localStorage` key `"themeMode"` via `window.basecoat.theme`.
   - Brand or domain colors (for example a clinical blue for hospitals) are set by overriding token values in `:root` and again in `.dark`, never by new classes. See [../basecoat/rules/lean.md](../basecoat/rules/lean.md) section 4.
5. **Card 1px Ring Contract**:
   - The Basecoat `.card` component includes its own subtle 1px ring and shadow. Adding `border` or `border-border` to `.card` is strictly FORBIDDEN.
6. **Deterministic Class Ordering**:
   Order all utility classes deterministically on every element:
   `Basecoat Class (.card/.btn/.input)` -> `Layout (block/flex/grid/hidden)` -> `Positioning (relative/sticky/fixed)` -> `Alignment (items-center/justify-between/col-span)` -> `Sizing (w/h/size/max-w)` -> `Spacing (p/m/gap)` -> `Typography (text/font/tracking/leading/tabular-nums)` -> `Surface/Background (bg-*)` -> `Borders/Rings (border-*/ring-*)` -> `Effects (shadow/opacity/transition)` -> `Interactive Variants (hover:/focus-visible:/dark:)`.
7. **Clean Generation (Zero Muda)**:
   - Deliver clean, executable markup directly without preambles, chat filler, or redundant commentary.
   - Forbid duplicate wrapper containers (`<div>` soup). Apply layout utilities directly to semantic HTML5 elements (`<header>`, `<main>`, `<nav>`, `<aside>`, `<section>`, `<footer>`).
   - Forbid emojis. Use clean inline SVG icons (e.g. Lucide / Phosphor SVG paths).

## File-Based Workflow

Before authoring custom markup, resolve every piece from the local references:
1. **Page shape**: pick one layout from [layouts/SKILL.md](./layouts/SKILL.md), then read [page-types/dashboard.md](./page-types/dashboard.md), [auth.md](./page-types/auth.md), [settings.md](./page-types/settings.md), or [reading-views.md](./page-types/reading-views.md) for its slot structure.
2. **Blocks**: read the matching guide in [block-patterns/](./block-patterns/) for sidebars, metrics, tables, forms, charts, navigation, and content.
3. **Components**: open `../basecoat/components/<name>.md` and copy the Anatomy markup with its `class` and `data-*` attributes intact. Never invent component classes.
4. **Rules**: apply [../basecoat/rules/composition.md](../basecoat/rules/composition.md), plus `forms.md`, `icons.md`, and `styling.md` from the same folder.
5. **Self-audit**: work through [audit/checklist.md](./audit/checklist.md) against the generated markup and fix every unchecked item before finishing.

## Master Routing Directives

Consult the specialized dashboard guides before generating markup:
- [foundations/theme.md](./foundations/theme.md) - Design foundations, theming, and dark mode resolver
- [block-patterns/sidebars.md](./block-patterns/sidebars.md) - Sidebars 01-16 architectures and slot targets
- [block-patterns/metrics.md](./block-patterns/metrics.md) - Metric cards, KPI grids, delta badges
- [block-patterns/tables.md](./block-patterns/tables.md) - Data tables, sticky headers, row actions, pagination footer, density
- [block-patterns/filters.md](./block-patterns/filters.md) - Filter bars, status groups, debounced search, URL-query state
- [block-patterns/forms.md](./block-patterns/forms.md) - Form hierarchy, input groups, validation
- [block-patterns/charts.md](./block-patterns/charts.md) - Dashboard chart containers and responsive layouts
- [block-patterns/navigation.md](./block-patterns/navigation.md) - App shells, breadcrumbs, command menus, tabs
- [block-patterns/content.md](./block-patterns/content.md) - Collapsed record metadata
- [layouts/SKILL.md](./layouts/SKILL.md) - Page-structure skeletons (sidebar-app through print-sheet)
- [signatures/SKILL.md](./signatures/SKILL.md) - The one memorable element for a page
- [page-types/dashboard.md](./page-types/dashboard.md) - Dashboards 01-07 complete blueprints
- [page-types/auth.md](./page-types/auth.md) - Auth split-screens (login 01-05, signup 01-05, otp 01-05)
- [page-types/settings.md](./page-types/settings.md) - Workspace settings and preferences
- [page-types/reading-views.md](./page-types/reading-views.md) - Document viewers, detail slide-overs
- [audit/checklist.md](./audit/checklist.md) - Quality inspection checklist and audit protocol
- [../basecoat/rules/lean.md](../basecoat/rules/lean.md) - Lean single-file HTML: CDN setup, real 1.3 markup traps, token theming, mobile, zero-KB effects, theme-aware charts
- [../basecoat/rules/density.md](../basecoat/rules/density.md) - Density levels, operate-mode content rules, A4 print recipe
