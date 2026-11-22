import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // Keep the production bundle usable on iOS Safari 15 and other older
    // evergreen browsers instead of Vite 8's Safari 16.4 default baseline.
    target: ['safari15', 'chrome109', 'edge109', 'firefox115'],
    cssTarget: 'safari15',
  },
});
