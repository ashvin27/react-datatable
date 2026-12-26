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

Node >= 18. CI (`.github/workflows/ci.yml`) runs typecheck, lint, format:check, tests with coverage, build and `npm pack --dry-run` on Node 20 and 22, and deploys Storybook to gh-pages on pushes to `master`. `.github/workflows/release.yml` publishes to npm when a GitHub Release is published (see Build and publish). Run the same gates locally before calling work done.

## Architecture

`src/ReactDatatable.tsx` only composes hooks and components; it holds no logic of its own beyond wiring.

Data flow:

1. **Config and props**: `resolveConfig(userConfig)` (`src/config/defaultConfig.ts`, memoized on the `config` prop) merges user config over the deeply frozen `defaultConfig`. `export` and `language` (with `pagination`, `export`, `aria`) are deep-merged; `undefined` values are skipped; `pagination` is normalized to `'basic' | 'advanced'`. `normalizeProps` / `normalizeColumns` / `normalizeIcons` (`src/config/normalizeProps.ts`) map props that are not config (`rowKey`, `serverSide`, `defaultPageSize`, `defaultSort`, ...). **The 1.x snake_case names are deprecated aliases handled only in these two files** (each calls `warnDeprecated` from `src/utils/warn.ts`, a dev-only `warnOnce`); components only ever see the 2.0 names. The new name wins when both are set. Aliases go away in 3.0.
2. **State**: `useTableState(defaults, control, callbacks)` (`src/hooks/useTableState.ts`) is a `useReducer` over `{ filter, pageSize, pageNumber, sort, tempPage }`. Each slice is controlled when its prop (`search`, `page`, `pageSize`, `sort`; `sort: false` counts as controlled) is defined, otherwise internal; `default*` props only seed the reducer (a dev warning fires if they change). `tableReducer` is pure and exported for tests. Each action computes the next state from the _effective_ state, dispatches `{ type: 'replace' }`, and calls `onChange(state, { reason })` synchronously from the event handler with the **next** state (`{ search, page, pageSize, sort }` plus the deprecated 1.x keys), then the matching `onSearchChange` / `onPageSizeChange` / `onSortChange`; `goToPage` also fires `onPageChange({ previousPage, page, ... })` and ignores NaN / same-page navigation. Filter and page-size changes reset to page 1. Do not move callbacks into an effect. The search input debounces locally (`config.searchDebounce`, default 0, or 300 with `serverSide`).
3. **Derived data**: `useTableData` (`src/hooks/useTableData.ts`) is a memoized pipeline. Static mode: sort (custom `sortFn` or `utils/sort.ts` with the column's `sortValue`, a stable lodash-`orderBy`-compatible sort: numeric strings as numbers, other strings case-insensitive) -> filter (`utils/filter.ts`, case-insensitive substring over `searchValue` or the key value of non-hidden, `searchable` columns; `0`/`false` match) -> paginate. Column keys are read with `getValue` (`utils/cellValue.ts`), which resolves dotted paths. Server-side mode (`serverSide`): `records` pass through untouched and `totalRecords` drives the page count. The requested page is clamped to `1..pages` here, so a page beyond the data (e.g. after records shrink) shows the last page.
4. **Rendering**: presentational components in `src/components/` (`TableHeader` with length menu / filter / export buttons, `TableHead`, `TableBody` / `TableRow` / `TableCell`, `TableFooter` with `BasicPagination` or `AdvancePagination`). They are stateless and receive values and callbacks via props. Sortable headers are focusable and handle Enter/Space with `aria-sort`. Hidden columns are filtered out once in `ReactDatatable.tsx` (they stay available for sorting). Row keys come from `rowKey` (property or function); missing/duplicate keys warn and fall back to unique keys. Rows with `onRowClick` are focusable and activate on Enter/Space. The `rowIndex` passed to `cell`, `exportValue` and `onRowClick` is the record's index in the `records` prop (looked up via a Map), not its visible position. `ReactDatatable` is a generic `forwardRef` exposing `DatatableHandle` (`getState`, `reset`, `setPage`, `setSort`, `exportCsv`, ...).
5. **Styling**: `ReactDatatable` provides `StylingContext` (`src/components/styling.ts`: `{ unstyled, classNames, styles, icons }`). Class names come from `bem(block)` (`src/components/bem.ts`): `b()`, `b('item', { active })`, ``b('cell', [align && `align-${align}`])``. Components pass their BEM classes to `useSlot(slot, classes)`, which appends the user's `classNames[slot]` and returns `styles[slot]`. Only the root reads `unstyled`: it renders `asrt-unstyled` instead of `asrt` plus its modifiers, so no theme rule matches while every BEM class stays. Per-record values (`rowClassName`, `rowStyle`, `column.className`, `column.style`) go through `resolvePerRecord`. Default icons are inline SVGs in `src/components/icons.tsx`. Table modifiers (`asrt-table--bordered` / `--striped` / `--hover`) come from `config`; the `className` prop is appended to the root. Every new slot needs a `TableSlot` entry, a characterization test in `src/__tests__/styling.test.tsx`, and a README row. Every new element needs a BEM class and, if themed, rules in its component's CSS file (selectors `.asrt .asrt-block__element`); new component tokens go in that file's header comment and the README token table.
6. **Export**: `useExport` builds rows lazily on click from the processed (sorted + filtered, unpaginated) records. `utils/export/buildExportRows` resolves each cell as `exportValue` -> string/number `cell` output (HTML stripped) -> key value -> `''`, never `[object Object]`, skipping `exportable: false` columns; then `toCsv` / `toExcelHtml` + `excelBlob` / `printTable`, with `downloadBlob` for files.

Public API surface is exactly `src/index.ts` (component, `defaultConfig`, and the types in `src/types.ts`). Anything not exported there is internal. The public API is camelCase. New props and options must be camelCase; the 1.x snake_case names (`total_record`, `key_column`, `page_size`, `show_*`, `TrOnlyClassName`, ...) are accepted only as `@deprecated` aliases in `src/config/` until 3.0. Do not reintroduce them anywhere else.

## Testing

Vitest with jsdom, Testing Library and `@testing-library/jest-dom` (setup in `src/test/setup.ts`; `globals: false`, so import `describe`/`it`/`expect` from `vitest`). Two layers:

- `src/__tests__/*.test.tsx`: characterization tests that render the full `ReactDatatable` and pin user-visible behavior (rendering, sorting, filtering, pagination, page size, dynamic mode, export, visibility). `quirks.test.tsx` documents legacy bugs that were fixed. Shared data lives in `src/__tests__/fixtures.ts` and `src/__fixtures__/`.
- Colocated `*.test.ts(x)` next to utils, hooks and components for unit-level behavior.

Behavior changes should update the characterization tests deliberately, not incidentally.

## Build and publish

- `tsup.config.ts`: single entry `src/index.ts`, ESM (`dist/index.js`) + CJS (`dist/index.cjs`) with `.d.ts`/`.d.cts`, target es2019, React externalized, uses `tsconfig.build.json`. `onSuccess` runs PostCSS on `src/styles/index.css` and writes one bundled `dist/styles.css` (targets from `browserslist` in package.json). `postcss.config.js` holds the same plugins for Storybook.
- `package.json` `exports` maps `.` (import/require with their own types), `./styles.css` and `./package.json`; `sideEffects` is `["*.css"]`; only `dist` is published.
- `prepublishOnly` runs typecheck, lint, test and build.
- Releases: bump `version` in `package.json`, then publish a GitHub Release tagged `vX.Y.Z` (matching the version). `release.yml` fails on a tag/version mismatch or when the release's "pre-release" flag disagrees with the version, reruns the CI gates and runs `npm publish` via npm trusted publishing (OIDC, no token; provenance is automatic). Versions with a `-` suffix (`2.1.0-beta.1`) go to the `next` dist-tag, others to `latest`. The trusted publisher is configured on npmjs.com for workflow `release.yml`; renaming the file breaks publishing.
- Stories (`src/**/*.stories.tsx`) are excluded from coverage and from the build entry.
