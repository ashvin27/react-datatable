import { copyFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { defineConfig } from 'tsup';

const STYLES_SRC = 'src/styles/react-datatable.css';
const STYLES_DEST = 'dist/styles.css';

export default defineConfig({
  entry: { index: 'src/index.tsx' },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  target: 'es2019',
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  tsconfig: 'tsconfig.build.json',
  async onSuccess() {
    if (existsSync(STYLES_SRC)) {
      await mkdir('dist', { recursive: true });
      await copyFile(STYLES_SRC, STYLES_DEST);
    }
  },
});
