import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

// Only this site may be contacted: no trackers, no outside scripts.
const CSP =
  "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'";

/** Writes sw.js with a list of every built file, so the whole game works offline. */
function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
    ],
    generateBundle: {
      order: 'post',
      handler(_o, bundle) {
        const pub = readdirSync('public').filter((f) => !f.startsWith('_') && !f.startsWith('.'));
        const files = [...Object.keys(bundle).filter((f) => f !== 'index.html'), ...pub];
        const hash = createHash('sha256');
        for (const f of Object.values(bundle)) hash.update(f.type === 'chunk' ? f.code : f.source);
        for (const f of pub) hash.update(readFileSync(`public/${f}`));
        const template = readFileSync('src/save/sw-template.js', 'utf8');
        hash.update(template);
        const source = template
          .replace('__VERSION__', hash.digest('hex').slice(0, 12))
          .replace('__FILES__', JSON.stringify(['./', ...files]));
        this.emitFile({ type: 'asset', fileName: 'sw.js', source });
      },
    },
  };
}

export default defineConfig({ base: './', plugins: [offline()], build: { target: 'safari16', chunkSizeWarningLimit: 900 } });
