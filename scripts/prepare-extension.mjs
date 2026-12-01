import { copyFile, mkdir } from 'node:fs/promises';
import { build } from 'esbuild';

const vendor = 'extension/vendor';
const encoder = 'node_modules/@mediabunny/mp3-encoder';
const assets = {
  'mediabunny-mp3-encoder.worker.js': `${encoder}/dist/bundles/mediabunny-mp3-encoder.worker.js`,
  'mediabunny.LICENSE': 'node_modules/mediabunny/LICENSE',
  'mediabunny-mp3-encoder.LICENSE': `${encoder}/LICENSE`,
  'lame.COPYING': `${encoder}/licenses/lame/COPYING`,
  'lame.LICENSE': `${encoder}/licenses/lame/LICENSE`
};

await mkdir(vendor, { recursive: true });
await Promise.all([
  build({
    entryPoints: ['extension/offscreen/transcode.js'],
    outfile: `${vendor}/transcode.mjs`,
    bundle: true,
    minify: true,
    format: 'esm'
  }),
  ...Object.entries(assets).map(([name, source]) => copyFile(source, `${vendor}/${name}`))
]);
