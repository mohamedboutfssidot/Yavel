// Build used by Cloudflare Pages. One Pages project per product, each with its own build command:
//   npm run build:cf:web      -> web-us      website (San Francisco)
//   npm run build:cf:mobile   -> mobile-us   phone app, same content as the website
// The mode can also be given directly (`node scripts/build-cf.mjs mobile-ma`) or through the YAVEL_MODE variable
// (web-ma / mobile-ma build the Marrakech market). An argument wins over the variable, so a project's command
// can never be overridden by a stale environment variable.
// Output goes to dist/cf so both projects share the same "build output directory".
import { build } from 'vite';

const mode = process.argv[2] || process.env.YAVEL_MODE || 'web-us';
if (!/^(web|mobile)-(ma|us)$/.test(mode)) {
  console.error(`Unknown mode "${mode}". Use web-us, web-ma, mobile-ma or mobile-us.`);
  process.exit(1);
}
await build({ mode, build: { outDir: 'dist/cf' } });
console.log(`Built "${mode}" into dist/cf`);
