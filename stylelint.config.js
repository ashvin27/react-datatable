// @ts-check
/** BEM: `asrt-block`, `asrt-block__element`, `asrt-block--modifier`, `asrt-block__element--modifier`. */
const word = '[a-z0-9]+(?:-[a-z0-9]+)*';
const bem = `^asrt(?:-${word})?(?:__${word})?(?:--${word})?$`;

/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard'],
  ignoreFiles: ['dist/**', 'coverage/**', 'storybook-static/**', 'node_modules/**'],
  rules: {
    'selector-class-pattern': [
      bem,
      { message: (selector) => `Expected "${selector}" to be a BEM class prefixed with asrt-` },
    ],
    'custom-property-pattern': [`^asrt-${word}$`, { message: 'Expected --asrt-* custom property' }],
    'keyframes-name-pattern': [`^asrt-${word}$`, { message: 'Expected asrt-* keyframes' }],
  },
};
