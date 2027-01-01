import { defineConfig } from 'eslint/config';
import eslintReact from '@eslint-react/eslint-plugin';
import eslintReactHooks from 'eslint-plugin-react-hooks';

/**
 * ESLint config for React in JavaScript projects.
 */
export default defineConfig([
  {
    extends: [
      eslintReactHooks.configs.flat.recommended,
    ],
    files: ['**/*.ts'],
    name: 'Only Hooks',
  },
  {
    extends: [
      eslintReact.configs['strict-type-checked'],
      eslintReactHooks.configs.flat.recommended,
    ],
    files: ['**/*.tsx'],
    name: 'JSX',
    settings: {
      react: {
        pragma: 'React',
        version: 'detect',
      },
    },
  },
]);
