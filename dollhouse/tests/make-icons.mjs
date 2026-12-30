// Draws the home screen icon. Run: node tests/make-icons.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="100%" height="100%"><rect width="180" height="180" fill="#bfe3e0"/><path d="M0 120q90-26 180 0v60H0z" fill="#8cc76b"/><g stroke-linejoin="round" stroke-linecap="round"><path d="M69 42h48l31 14-9 37-13-3 3 55H57l3-55-13 3-9-37z" fill="#fffdf8" transform="translate(3 4)"/><path d="M66 38h48l31 14-9 37-13-3 3 55H54l3-55-13 3-9-37z" fill="none" stroke="#3b2a4a" stroke-width="7"/><path d="M72 39q18 24 36 0" fill="none" stroke="#3b2a4a" stroke-width="6"/><path d="M74 78h34l-21 45" fill="none" stroke="#f26b4e" stroke-width="13"/></g></svg>`;
const b = await chromium.launch();
for (const [name, size] of [['apple-touch-icon', 180], ['icon-192', 192], ['icon-512', 512]]) {
  const p = await b.newPage({ viewport: { width: size, height: size } });
  await p.setContent(`<body style="margin:0">${art}`);
  await p.screenshot({ path: `public/${name}.png` });
}
await b.close();
