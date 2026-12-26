# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`@ashvin27/react-datatable` is a published npm library: one React component (`ReactDatatable`, default and named export) that renders a jQuery-DataTables-style table with pagination (basic/advance), single-column sort, text filter, and Excel/CSV/print export. It is written in TypeScript, has zero runtime dependencies (`react`/`react-dom` 18 are peers; React 17 is not supported because its `react/jsx-runtime` has no exports map, which breaks native ESM resolution), and renders BEM class names only (`asrt` root block, one `asrt-<component>` block per component, `__element`, `--modifier`; no framework classes). An optional theme ships as `@ashvin27/react-datatable/styles.css`, built by PostCSS (`postcss-import` + `autoprefixer`) from `src/styles/index.css`, which imports `tokens.css`, `base.css` and one CSS file colocated with each component (`src/components/**/*.css`). Global `--asrt-*` tokens are declared on `.asrt`; theme and density are root modifiers (`asrt--theme-dark`, `asrt--density-compact`). Per-component tokens (`--asrt-<block>-*`) are never declared, only read with a fallback (`var(--asrt-pagination-item-bg, var(--asrt-surface))`), so they work when set on any ancestor. Rules are `.asrt .asrt-*` (two classes, deliberately not `@layer`: unlayered global resets such as Tailwind v3 preflight would beat layered rules).

`README.md` documents the public API (Props / Options / Language / Columns tables). Keep it in sync whenever props, config keys, defaults or callback payloads change.

## Commands

```bash
npm run build            # tsup -> dist/ (ESM + CJS + .d.ts) + PostCSS -> dist/styles.css
npm run dev              # tsup --watch
npm run typecheck        # tsc --noEmit
npm run lint             # eslint . (type-aware typescript-eslint, react, react-hooks, jsx-a11y) + lint:css
npm run lint:css         # stylelint src/**/*.css (stylelint-config-standard; selector-class-pattern enforces asrt- BEM)
npm run lint:fix
npm run format           # prettier --write .
npm run format:check
npm test                 # vitest run
npm run test:watch
npm run coverage         # vitest run --coverage (v8)
npm run storybook        # Storybook 8 on :6006; build-storybook for a static build

npx vitest run src/utils/sort.test.ts          # single test file
npx vitest run -t "onChange receives the new"  # tests whose name matches
```

Node >= 18. CI (`.github/workflows/ci.yml`) runs typecheck, lint, format:check, tests with coverage, build and `npm pack --dry-run` on Node 20 and 22, and deploys Storybook to gh-pages on pushes to `master`. Run the same gates locally before calling work done.

## Architecture

`src/ReactDatatable.tsx` only composes hooks and components; it holds no logic of its own beyond wiring.

Data flow:

1. **Config**: `resolveConfig(userConfig)` (`src/config/defaultConfig.ts`, memoized on the `config` prop) merges user config over `defaultConfig`. `button`, `language` and `language.pagination` are deep-merged; `undefined` values are skipped; `sort` is normalized to `{ column, order }` or `false` (the default: no initial sort); `pagination` is normalized to `'basic' | 'advance'`.
2. **State**: `useTableState` (`src/hooks/useTableState.ts`) is a `useReducer` over `{ filter, pageSize, pageNumber, sort, tempPage }`. `tableReducer` is pure and exported for tests. Each action handler computes the next state with the reducer, dispatches it, and calls `onChange` synchronously from the event handler with the **next** state (`{ filter_value, page_number, page_size, sort_order }`); `goToPage` also fires `onPageChange({ previous_page, current_page })` and ignores NaN / same-page navigation. Filter and page-size changes reset to page 1. Do not move `onChange` into an effect.
3. **Derived data**: `useTableData` (`src/hooks/useTableData.ts`) is a memoized pipeline. Static mode: sort (custom `onSort` or `utils/sort.ts`, a stable lodash-`orderBy`-compatible sort: numeric strings as numbers, other strings case-insensitive) -> filter (`utils/filter.ts`, case-insensitive substring over column keys; `0`/`false` match) -> paginate. Dynamic mode (`dynamic` prop): `records` pass through untouched and `total_record` drives the page count. The requested page is clamped to `1..pages` here, so a page beyond the data (e.g. after records shrink) shows the last page.
4. **Rendering**: presentational components in `src/components/` (`TableHeader` with length menu / filter / export buttons, `TableHead`, `TableBody` / `TableRow` / `TableCell`, `TableFooter` with `BasicPagination` or `AdvancePagination`). They are stateless and receive values and callbacks via props. Sortable headers are focusable and handle Enter/Space with `aria-sort`. The `rowIndex` passed to `cell` and `onRowClicked` is the record's index in the `records` prop (looked up via a Map), not its visible position.
5. **Styling**: `ReactDatatable` provides `StylingContext` (`src/components/styling.ts`: `{ unstyled, classNames, styles, icons }`). Class names come from `bem(block)` (`src/components/bem.ts`): `b()`, `b('item', { active })`, ``b('cell', [align && `align-${align}`])``. Components pass their BEM classes to `useSlot(slot, classes)`, which appends the user's `classNames[slot]` and returns `styles[slot]`. Only the root reads `unstyled`: it renders `asrt-unstyled` instead of `asrt` plus its modifiers, so no theme rule matches while every BEM class stays. Per-record values (`rowClassName`, `rowStyle`, `column.className`, `column.style`) go through `resolvePerRecord`. Default icons are inline SVGs in `src/components/icons.tsx`. Table modifiers (`asrt-table--bordered` / `--striped` / `--hover`) come from `config`; a custom `className` prop is only appended. Every new slot needs a `TableSlot` entry, a characterization test in `src/__tests__/styling.test.tsx`, and a README row. Every new element needs a BEM class and, if themed, rules in its component's CSS file (selectors `.asrt .asrt-block__element`); new component tokens go in that file's header comment and the README token table.
6. **Export**: `useExport` builds rows lazily on click from the processed (sorted + filtered, unpaginated) records. `utils/export/buildExportRows` resolves each cell as `exportValue` -> string/number `cell` output (HTML stripped) -> `record[key]` -> `''`, never `[object Object]`; then `toCsv` / `toExcelHtml` + `excelBlob` / `printTable`, with `downloadBlob` for files.

Public API surface is exactly `src/index.ts` (component, `defaultConfig`, and the types in `src/types.ts`). Anything not exported there is internal. Prop and config names stay snake_case (`total_record`, `key_column`, `page_size`, `show_*`, `filter_value`, ...) and `TrOnlyClassName` keeps its casing for backward compatibility with the pre-TypeScript releases; do not rename them.

## Testing

Vitest with jsdom, Testing Library and `@testing-library/jest-dom` (setup in `src/test/setup.ts`; `globals: false`, so import `describe`/`it`/`expect` from `vitest`). Two layers:

- `src/__tests__/*.test.tsx`: characterization tests that render the full `ReactDatatable` and pin user-visible behavior (rendering, sorting, filtering, pagination, page size, dynamic mode, export, visibility). `quirks.test.tsx` documents legacy bugs that were fixed. Shared data lives in `src/__tests__/fixtures.ts` and `src/__fixtures__/`.
- Colocated `*.test.ts(x)` next to utils, hooks and components for unit-level behavior.

Behavior changes should update the characterization tests deliberately, not incidentally.

## Build and publish

- `tsup.config.ts`: single entry `src/index.ts`, ESM (`dist/index.js`) + CJS (`dist/index.cjs`) with `.d.ts`/`.d.cts`, target es2019, React externalized, uses `tsconfig.build.json`. `onSuccess` runs PostCSS on `src/styles/index.css` and writes one bundled `dist/styles.css` (targets from `browserslist` in package.json). `postcss.config.js` holds the same plugins for Storybook.
- `package.json` `exports` maps `.` (import/require with their own types), `./styles.css` and `./package.json`; `sideEffects` is `["*.css"]`; only `dist` is published.
- `prepublishOnly` runs typecheck, lint, test and build.
- Stories (`src/**/*.stories.tsx`) are excluded from coverage and from the build entry.
