// Build target: "web" (desktop site with landing page) or "mobile" (phone app shell).
export const TARGET=import.meta.env.VITE_TARGET||'web';
export const WEB=TARGET==='web'?1:0;
export const WEBEN=WEB;
