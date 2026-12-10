import { defineConfig } from 'eslint/config';

import eslintConfig from '@trshcmpctr/eslint-config';
import eslintConfigNode from '@trshcmpctr/eslint-config-node';
import eslintConfigTypescript from '@trshcmpctr/eslint-config-typescript';

export default defineConfig([
  eslintConfig,
  eslintConfigNode,
  eslintConfigTypescript,
]);
