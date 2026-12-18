import type { Preview } from '@storybook/react';

import '../src/styles/react-datatable.css';

const preview: Preview = {
  parameters: {
    layout: 'padded',
    controls: {
      expanded: true,
      sort: 'requiredFirst',
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // Fail nothing at build time; surface violations in the a11y panel.
      element: '#storybook-root',
    },
  },
  tags: ['autodocs'],
};

export default preview;
