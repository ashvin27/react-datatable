import { mkdir, readFile, writeFile } from 'node:fs/promises';
import postcss from 'postcss';
import postcssImport from 'postcss-import';
import autoprefixer from 'autoprefixer';
import { defineConfig } from 'tsup';

const STYLES_SRC = 'src/styles/index.css';
const STYLES_DEST = 'dist/styles.css';

/** Inlines the colocated component stylesheets into one dist/styles.css. */
async function buildStyles() {
  const css = await readFile(STYLES_SRC, 'utf8');
  const result = await postcss([postcssImport(), autoprefixer()]).process(css, {
    from: STYLES_SRC,
    to: STYLES_DEST,
  });
  await mkdir('dist', { recursive: true });
  await writeFile(STYLES_DEST, result.css);
}

export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  target: 'es2019',
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  tsconfig: 'tsconfig.build.json',
  onSuccess: buildStyles,
});
