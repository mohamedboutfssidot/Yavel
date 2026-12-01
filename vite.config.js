import { defineConfig } from 'vite';

// Two products are built from the same source tree:
//   web-us     desktop-first website for San Francisco (landing page + app)
//   mobile-ma  phone-first app shell for Guéliz (Marrakech)
// Modes are defined by the .env.<mode> files (VITE_TARGET = web|mobile, VITE_MARKET = ma|us).
// BASE_PATH lets GitHub Pages serve each build from a sub-folder.
export default defineConfig(({ mode }) => ({
  base: process.env.BASE_PATH || './',
  build: {
    outDir: `dist/${mode}`,
    emptyOutDir: true,
    sourcemap: true,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1500,
  },
}));
