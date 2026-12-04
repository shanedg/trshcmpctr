import { defineConfig } from 'eslint/config';
import globals from 'globals';

import eslintConfig from '@trshcmpctr/eslint-config';
import eslintConfigNode from '@trshcmpctr/eslint-config-node';

export default defineConfig([
  {
    ignores: [
      'node_modules',
    ],
  },
  eslintConfig,
  {
    extends: [
      eslintConfigNode,
    ],
    files: [
      './eslint.config.js',
    ],
  },
  {
    files: [
      'src/**/*.js',
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
]);
