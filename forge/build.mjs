// Forge port: assembles the two static resources Forge serves (static/importer for the page, static/graph for the macro)
// from the project's own files in the repository root (css, js, localization, schema, menu.html, dialog.html), with the
// files changed or added for Forge in src/ laid over them, and the libraries the project carries in lib/. AUI 6.0.6, which the
// original loaded from Atlassian's CDN at run time, is taken from the copy the project carried in lib/aui. jQuery 1.8.3,
// loaded from Google's CDN at run time, is downloaded once into vendor/ and shipped with the app.
// The licence copied into each resource is the repository's own (../LICENSE).
// Fails if any page still points at an outside address. Usage: npm install && node build.mjs   (see README.md)
import fs from 'node:fs'; import path from 'node:path'; import { build } from 'esbuild';
const HERE = new URL('.', import.meta.url).pathname, ROOT = HERE + '../', SRC = HERE + 'src/', LIB = ROOT + 'lib/', VENDOR = HERE + 'vendor/', OUT = HERE + 'static/';
const CDN = { 'jquery-1.8.3/jquery.min.js': 'https://ajax.googleapis.com/ajax/libs/jquery/1.8.3/jquery.min.js' };
for (const [f, url] of Object.entries(CDN)) { const to = VENDOR + f; if (fs.existsSync(to)) continue; fs.mkdirSync(path.dirname(to), { recursive: true });
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); fs.writeFileSync(to, Buffer.from(await r.arrayBuffer())); }
const SHARED = ['requirejs/require.js', 'purl/purl.js', 'vis/dist/vis-network.min.js', 'vis/dist/vis.css', 'vis/dist/img', 'aui/css', 'aui/js/aui.min.js', 'aui/js/aui-experimental.min.js'];
const ONLY = { importer: ['ajv/dist/ajv.min.js', 'lodash/dist/lodash.compat.min.js', 'jszip/dist/jszip.min.js', 'jszip-utils/dist/jszip-utils.min.js'], graph: [] };
fs.rmSync(OUT, { recursive: true, force: true });
await build({ entryPoints: [SRC + 'bridge-entry.js'], bundle: true, format: 'iife', minify: true, outfile: VENDOR + 'bridge.js', logLevel: 'error' });
for (const res of ['importer', 'graph']) { const o = OUT + res + '/'; fs.mkdirSync(o, { recursive: true });
  for (const d of ['css', 'js', 'localization', 'schema']) { fs.cpSync(ROOT + d, o + d, { recursive: true }); if (fs.existsSync(SRC + d)) fs.cpSync(SRC + d, o + d, { recursive: true }); }
  for (const f of ['menu.html', 'dialog.html']) fs.copyFileSync(ROOT + f, o + f);
  fs.copyFileSync(SRC + 'forge-ap.js', o + 'forge-ap.js');
  fs.copyFileSync(SRC + res + '.html', o + 'index.html'); fs.copyFileSync(VENDOR + 'bridge.js', o + 'bridge.js');
  for (const f of [...SHARED, ...ONLY[res]]) fs.cpSync(LIB + f, o + 'lib/' + f, { recursive: true });
  for (const f of Object.keys(CDN)) { fs.mkdirSync(path.dirname(o + 'lib/' + f), { recursive: true }); fs.copyFileSync(VENDOR + f, o + 'lib/' + f); }
  fs.copyFileSync(ROOT + 'LICENSE', o + 'LICENSE.txt'); fs.copyFileSync(HERE + 'NOTICE.md', o + 'NOTICE.md'); fs.copyFileSync(HERE + 'THIRD-PARTY.md', o + 'THIRD-PARTY.md');
  const html = fs.readFileSync(o + 'index.html', 'utf8'); const outside = html.match(/(?:src|href)="(?:https?:)?\/\/[^"]+"/g);
  if (outside) throw new Error(res + ': an outside address is left in index.html: ' + outside.join(', '));
}
const size = d => fs.readdirSync(d, { withFileTypes: true }).reduce((s, e) => s + (e.isDirectory() ? size(d + '/' + e.name) : fs.statSync(d + '/' + e.name).size), 0);
console.log('built: importer', (size(OUT + 'importer') / 1e6).toFixed(1), 'MB, graph', (size(OUT + 'graph') / 1e6).toFixed(1), 'MB');
