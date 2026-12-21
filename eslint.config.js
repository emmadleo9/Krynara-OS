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
      'eslint.config.js',
      'qa_tg.mjs',
    ],
  },
  eslint.configs.recommended,
  {
    files: ['**/*.{js,cjs}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
      },
    },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.node,
      },
    },
  },
  {
    files: ['gateway/routes/**/*.js', 'gateway/test/**/*.js', 'gateway/scripts/**/*.js', 'scripts/**/*.js'],
    rules: {
      'no-console': 'off',
      'no-process-exit': 'off',
    },
  },
];
