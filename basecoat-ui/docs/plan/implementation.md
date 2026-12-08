# Basecoat UI improvement plan (derived from joegreen-html)

Source of study: `/home/dy/code/joegreen-html` (plain HTML/JS app on Basecoat UI 1.3.0 + Tailwind browser 4.1.11).
Role: reference only. Basecoat UI is the target. Do not copy joegreen's app-specific data or its custom CSS smell.

## Goal

Capture generalizable capabilities demonstrated by joegreen-html and land them in Basecoat UI as:
- component references (`skills/basecoat/components/*.md`)
- reusable dashboard block patterns (`skills/basecoat-dashboard/block-patterns/*.md`)
- rules/guardrails (`skills/basecoat/rules/*.md`)

Keep Basecoat-native: no hand-written component CSS, no custom status pill. Where joegreen uses a custom CSS component (e.g. `.status-badge` with `--tone`), translate to Basecoat badge + chart token utilities + icon (see lean.md §9).

## Capability map (joegreen -> basecoat)

### Already covered by basecoat (no change)
- badge, breadcrumb, table, dialog, popover, select, combobox, alert-dialog, card, button, pagination, empty, field, input-group, skeleton, spinner, toast/sonner, tabs, accordion, sidebar, sheet, drawer.

### Generalizable capabilities missing in basecoat (implement)
1. **Data table with full operational controls** (joegreen `js/components/data-table.js` + `filter-bar.js`)
   - pagination footer: range summary, numbered pages with ellipsis, prev/next, page-size select, quick jumper.
   - empty state, loading state, striped rows, primary/transparent header variants.
   - merged cell pattern (primary value + muted secondary line), vertically centered.
   - filter bar: status button group, debounced search input with icon, selects, extra slot.
   - Update: `components/data-table.md`, `components/table.md`, `components/pagination.md`, `block-patterns/tables.md`, add `block-patterns/filters.md`.

2. **Searchable select (native + async)** (joegreen `search-select.js`, `async-search-select.js`, `select-trigger.js`, `popover-viewport.js`)
   - Retain native `<select>` for FormData/validation while rendering a Basecoat popover trigger.
   - Search input, clear button, single/multiple, keyboard navigation, loading/error/empty/retry, pagination.
   - Async variant: fetched options, debounce, request race guard, disabled state.
   - Viewport-aware positioning (open above/below, clamp to visual viewport) reusable for any popover.
   - Add: `components/search-select.md` (cover both sync and async), and note positioning in `components/popover.md`.

3. **Stepper / progress steps** (joegreen `steps.js`)
   - Horizontal ordered list with done/active/pending states, check icon, connector line, optional description.
   - Add: `components/steps.md`.

4. **File upload field** (joegreen `upload.js`)
   - Dashed drop zone, pick button, file metadata row, open/remove, 5MB guard, toast on failure, hidden file input, mock-only object URL.
   - Add: `components/upload.md`; cross-link in `rules/forms.md`.

5. **Confirm dialog promise wrapper** (joegreen `confirm.js`)
   - Promise<boolean> over alert-dialog, destructive default, cancel handling, max-height scroll.
   - Update: `components/alert-dialog.md` with confirm pattern (no new component).

6. **Modal with sizes and sticky header/footer** (joegreen `modal.js`)
   - sm/md/lg/xl widths, colored header, scrollable body, dismissible/non-dismissible, backdrop click.
   - Update: `components/dialog.md` with size variants and modal layout pattern.

7. **Image zoom / preview** (joegreen `image-zoom.js`)
   - Thumbnail button -> dialog preview; "No image" fallback.
   - Update: `components/dialog.md` (image preview pattern) or add `components/image-zoom.md`. Prefer fold into dialog.md.

8. **Page title row and page loading** (joegreen `page-title.js`, `page-loading.js`)
   - Title row with back button, description, action slot (filters/primary action on one row).
   - Full-area loading spinner with reduced-motion handling.
   - Update: `block-patterns/navigation.md` (page title) and `components/spinner.md`/`skeleton.md` (page loading) or add `components/page-loading.md`.

9. **Status badge (Basecoat-native)** (joegreen `status-badge.js` + custom CSS)
   - Translate the tone map into Basecoat badge with chart token utilities + icon + label (no custom CSS).
   - Update: `components/badge.md` with status badge recipe; keep lean.md §9 warning.

10. **Breadcrumb uppercase variant** (joegreen `breadcrumb.js`)
    - Uppercase tracking-wide trail with slash separator.
    - Update: `components/breadcrumb.md` variants.

11. **Density / operate-mode rules** (joegreen DESIGN.md 11 rules)
    - header <= 56px, title row <= 56px, table rows 36-40px (print 28px), <= 9 columns default, <= 2 tooltips, no jargon by default, percentages no decimals, volumes 2 decimals, default filters useful, print A4 layouts.
    - Add section to `rules/lean.md` or new `rules/density.md`.

12. **Print layout pattern** (joegreen `css/print.css`)
    - Page class + @page A4, hide shell with print:hidden, print rows 28px.
    - Add to `rules/lean.md` (print subsection) or `block-patterns` (print).

### Tensions / do not copy as-is
- joegreen's `.badge.status-badge` custom CSS (color-mix --tone) is explicitly the smell lean.md §9 warns about. Keep Basecoat-native recipe.
- joegreen's fixed heights (`h-[79px]` upload zone) conflict with lean.md arbitrary-pixel audit. Use token sizes.
- joegreen's modal colored header (`bg-primary`) is a brand choice, not a Basecoat default; document as optional variant.

## Implementation order (priority)
1. ✅ data-table/table/pagination + filters block pattern (done).
2. ✅ search-select + async (done).
3. ✅ steps + upload + confirm (done: steps.md, upload.md, alert-dialog confirm pattern).
4. ✅ badge status recipe + breadcrumb variant + image zoom (done: badge.md recipe, breadcrumb uppercase, dialog image preview pattern).
5. ✅ density/print rules + page title/loading (done: lean.md §10-11, page-loading.md, navigation page title row).

All priorities implemented in the skill docs (markdown reference). Runtime code now also includes prototype style integration (scaffold `--style`, dev picker, `?style=`, font tokens): see [styles.md](styles.md) phase 3.
Phase 2 (runtime kit, tokens, block patterns, playback, CDP): [enrichment-features.md](enrichment-features.md).

## Verification
- After edits, run `commands/component.md` mental check: every new file follows the established sections (Overview, Anatomy, Variants, FSM, data-icon, Correct, Incorrect).
- Ensure no invented Basecoat class names: only classes present in lean.md traps / existing component files.
- Count of component files increases; SKILL.md "58 components" may need update if strict.

## Out of scope
- App routing/state management, mock data, permission system (app-specific).
- joegreen's custom CSS component styles.
- Charts (already covered by basecoat-charts skill).
