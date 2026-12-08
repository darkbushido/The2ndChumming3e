#!/usr/bin/env node
/**
 * Run a prompt batch on the local ComfyUI, one job at a time · used with tools/spirit-art-prompts.mjs.
 *
 *   node tools/comfy-run.mjs <prompts.json> <out dir> [--count 2] [--only slug,slug] [--ckpt name] [--host http://127.0.0.1:8188]
 *
 * Each entry { slug, prompt, negative } becomes <out dir>/<slug>-<n>.png; existing files are skipped. It waits while the queue
 * holds anyone else's jobs and never cancels or clears anything. The graph follows the checkpoint (tools/comfy-graph.mjs):
 * Illustrious XL portraits by default (the spirits); `--ckpt flux1-dev-fp8.safetensors` for square Flux dev object pictures.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { graphFor } from './comfy-graph.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
const [file, outDir] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
if (!file || !outDir) { console.error('usage: comfy-run.mjs <prompts.json> <out dir> [--count N] [--only a,b] [--ckpt name]'); process.exit(2); }
const HOST = opt('host', 'http://127.0.0.1:8188');
const COUNT = Number(opt('count', 1));
const ONLY = (opt('only', '') ?? '').split(',').filter(Boolean);
const CKPT = opt('ckpt', 'illustriousXL20_v20.safetensors');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const getJson = async p => (await fetch(HOST + p)).json();

async function idle() {
  for (;;) { const q = await getJson('/queue'); if (!q.queue_running.length && !q.queue_pending.length) return; await sleep(5000); }
}

async function main() {
  const list = JSON.parse(readFileSync(resolve(file), 'utf8')).filter(e => !ONLY.length || ONLY.includes(e.slug));
  mkdirSync(resolve(outDir), { recursive: true });
  for (const e of list) for (let n = 1; n <= COUNT; n++) {
    const out = join(resolve(outDir), `${e.slug}-${n}.png`);
    if (existsSync(out)) continue;
    await idle();
    const seed = Math.floor(Math.random() * 2 ** 31);
    const res = await (await fetch(`${HOST}/prompt`, { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt: graphFor(CKPT, e.prompt, e.negative ?? '', seed) }) })).json();
    if (!res.prompt_id) { console.error('rejected', JSON.stringify(res).slice(0, 400)); process.exit(1); }
    let img;
    while (!img) {
      await sleep(2000);
      const h = (await getJson(`/history/${res.prompt_id}`))[res.prompt_id];
      img = h?.outputs?.[7]?.images?.[0];
      if (h?.status?.status_str === 'error') { console.error('job failed', e.slug); process.exit(1); }
    }
    const bin = await fetch(`${HOST}/view?filename=${encodeURIComponent(img.filename)}&subfolder=${encodeURIComponent(img.subfolder)}&type=${img.type}`);
    writeFileSync(out, Buffer.from(await bin.arrayBuffer()));
    console.log(`${e.slug}-${n} (seed ${seed}) -> ${out}`);
  }
}
main().catch(err => { console.error(err); process.exit(1); });
