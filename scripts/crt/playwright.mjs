import { createRequire } from 'node:module';
// PLAYWRIGHT_PATH can be an external CommonJS package directory on Studio.
const { chromium, webkit } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_PATH || 'playwright',
);
export { chromium, webkit };
