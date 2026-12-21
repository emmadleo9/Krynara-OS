// @ts-check
import eslint from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: [
      'node_modules',
      'console/node_modules',
      'gateway/node_modules',
      'gateway/dist',
      'console/dist',
      'build',
      'dist',
      'target',
      '*.lock',
      '_refs/**',
      '_ref_map/**',
    ],
  },
  eslint.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
      },
    },
  },
  {
    files: ['gateway/index.js', 'gateway/routes/**/*.js', 'gateway/test/**/*.js', 'gateway/scripts/**/*.js', 'scripts/**/*.js'],
    rules: {
      'no-console': 'off',
      'no-process-exit': 'off',
    },
  },
];
