import js from '@eslint/js';
import comments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import { defineConfig } from 'eslint/config';
import { configs as packageJson } from 'eslint-plugin-package-json';
import { configs as regex } from 'eslint-plugin-regexp';

/**
 * Duplicates @trshcmpctr/eslint-config to avoid cyclical dependencies
 */
export default defineConfig([
  {
    extends: [
      packageJson.recommended,
      packageJson.stylistic,
    ],
    files: ['package.json'],
    rules: {
      'package-json/valid-scripts': 'off',
    },
  },
  js.configs.recommended,
  comments.recommended,
  regex['flat/recommended'],
  {
    files: [
      '**/*.cjs',
      '**/*.js',
    ],
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          impliedStrict: true,
        },
      },
    },
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
      reportUnusedInlineConfigs: 'error',
    },
    rules: {
      '@eslint-community/eslint-comments/require-description': ['error'],
      'linebreak-style': ['error', 'unix'],
      'indent': ['warn', 2],
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'semi': ['warn', 'always'],
      'quotes': ['warn', 'single', { avoidEscape: true }],
    },
  },
]);
