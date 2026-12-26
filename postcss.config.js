// @ts-check
/** Used by Storybook (Vite). The package build runs the same plugins in tsup.config.ts. */
import autoprefixer from 'autoprefixer';
import postcssImport from 'postcss-import';

export default {
  plugins: [postcssImport(), autoprefixer()],
};
