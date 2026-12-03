// Build target: "web" (desktop site with landing page) or "mobile" (phone app shell).
export const TARGET=import.meta.env.VITE_TARGET||'web';
export const WEB=TARGET==='web'?1:0;
// The US website is English-only. Every other market keeps the language switcher (FR / EN / AR), like the phone app.
export const WEBEN=(WEB&&(import.meta.env.VITE_MARKET||'ma')==='us')?1:0;
