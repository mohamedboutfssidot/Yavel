// Build used by Cloudflare Pages. One Pages project per product, selected with the YAVEL_MODE variable:
//   YAVEL_MODE=web-us      (default)  website for San Francisco
//   YAVEL_MODE=mobile-us              phone app, same content as the website
//   (web-ma / mobile-ma build the Marrakech market)
// Output goes to dist/cf so both projects share the same "build output directory".
import { build } from 'vite';

const mode = process.env.YAVEL_MODE || 'web-us';
if (!/^(web|mobile)-(ma|us)$/.test(mode)) {
  console.error(`Unknown YAVEL_MODE "${mode}". Use web-us, web-ma, mobile-ma or mobile-us.`);
  process.exit(1);
}
await build({ mode, build: { outDir: 'dist/cf' } });
console.log(`Built "${mode}" into dist/cf`);
