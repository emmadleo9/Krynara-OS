import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: [
      'gateway/test/**/*.spec.js',
      'gateway/routes/**/*.spec.js',
      'gateway/scripts/**/*.spec.js',
    ],
    exclude: [
      'node_modules',
      'gateway/node_modules',
      'console/node_modules',
      'gateway/dashboard/**',
    ],
    globals: false,
    environment: 'node',
    // native-parity spec skips cleanly when the Rust sidecar is not running
    testTimeout: 10000,
    hookTimeout: 10000,
  },
});
