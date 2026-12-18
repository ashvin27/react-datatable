# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`@ashvin27/react-datatable` is a published npm library: one React component (`ReactDatatable`) that renders a jQuery-DataTables-style table with pagination, multi-column sort, text filter, and Excel/CSV/print export. Markup uses Bootstrap class names (`row`, `col-md-6`, `page-item`, `form-control`) plus `asrt-*` hooks. The library ships no CSS of its own. The public API is documented in `README.md` (Props / Options / Columns tables). Keep the README in sync when you change props or config keys.

## Commands

```bash
npm run transpile   # babel src -> lib (runs automatically on prepublishOnly)
npx tsc --noEmit    # type-check (strict mode, see tsconfig.json)
```

`tsc` currently fails with about 157 errors, mostly `Property 'div' does not exist on type 'JSX.IntrinsicElements'`. That points to a TypeScript or `@types/react` setup problem rather than the component code, but this is not confirmed. TypeScript here is the transitive 4.9.5 from `react-scripts`, and `@types/react` is 18.2.44. Sort out the TS setup before treating type errors as real bugs.

There is no test suite: `npm test` just exits 1. There is no linter configured.

## Current state of the TypeScript migration (branch `feature/typescript_conversion`)

Commit `968a310` converted the source to `.tsx` and deleted a lot of supporting files. Several scripts in `package.json` are now broken. Fix these before relying on them:

- **`transpile` does not compile `.tsx`**: `babel` only picks up `.js`-family files by default. It needs `--extensions ".ts,.tsx"`. It also emits no `.d.ts` files, even though `tsconfig.json` sets `declaration: true`. Generating declarations needs a separate `tsc --emitDeclarationOnly` step.
- **Undeclared dependencies**: `typescript` and `@babel/preset-typescript` work only because `react-scripts` pulls them in transitively. Add them to `devDependencies` explicitly.
- **Two Babel configs both apply**: the project-wide `babel.config.js` (it includes preset-typescript) and the file-relative `.babelrc.json` (no TS preset, old JSX plugin). Babel merges them. Consolidating into `babel.config.js` is cleaner.
- **`build` (webpack) is broken**: `webpack.config.js` was deleted.
- **`storybook` / `start` / `build-storybook` / `deploy-storybook` are broken**: `.storybook/` and `stories/` were deleted, and Storybook isn't installed.
- **Styles are gone**: `src/style/index.js` and `src/assets/css/style.css` were deleted. Sort-arrow images and table styling no longer ship.
- `package.json` `main` points to `./lib/index.js`. `lib/` is gitignored and produced by `transpile`.

## Architecture

All state and logic live in `src/index.tsx`, a single function component. The `components/` files are purely presentational. They receive config and callbacks via props and hold no state.

- `TableHeader`: length menu, filter input, export buttons, and `extraButtons` (rendered only when `config.button.extra === true`).
- `TableFooter`: info text, plus either `BasicPagination` (first/prev/editable page input/next/last) or `AdvancePagination` (numbered pages with ellipses), picked by `config.pagination === "basic"`.

### Data flow in `index.tsx`

- **Config**: user `config` is shallow-merged over `defaultConfig` (`{ ...defaultConfig, ...userConfig }`). Nested objects such as `language` and `button` are **replaced, not merged**. A user passing a partial `language` loses the other default strings, and the footer reads `config.language.pagination.*` directly.
- **Two modes, controlled by the `dynamic` prop**:
  - `dynamic=false` (client-side): every render runs sort, then filter, then paginate over `records`. Sorting uses `onSort(column, records, order)` if provided, otherwise lodash `orderBy`, which treats numeric strings as numbers and compares other strings case-insensitively. The filter does a case-insensitive substring match across all column keys.
  - `dynamic=true` (server-side): `records` are rendered as-is, and `total_record` drives the page count. The parent is expected to refetch in `onChange`.
- **`onChange`** receives `{ filter_value, page_number, page_size, sort_order }`. `handleChange()` is called right after `setState`, so it reports the **previous** state values (stale closure). Keep this in mind for server-side mode.
- **Row identity**: `<tr key>` uses `record[config.key_column ?? 'id']`. The `rowIndex` passed to `cell`/`onRowClicked` is the index in the original `records` array, not the visible position.
- **Exports** (`getExportHtml`, `exportToCSV`) reapply sort and filter but not pagination. For `cell` renderers they call `String(col.cell(...))` and strip HTML, so a JSX cell exports as `[object Object]`.
- **Localization**: the `language` strings use the placeholders `_MENU_` (split to place the page-size `<select>`) and `_START_` / `_END_` / `_TOTAL_`.

### Type notes

The prop and config types (`Column`, `TableConfig`, `Language`, `ReactDatatableProps`) are exported from `src/index.tsx`. Some types don't match runtime usage:

- `extraButtons` is typed `React.ReactNode`, but `TableHeader` maps over it as an array of `{ className, title, children, onClick }`.
- `ReactDatatableState` is unused, left over from the class component.
- `defaultConfig.sort` defaults to column `'test'`.
