// npm run evaluate: runs the scripted scenario test in submissions/presentation/evaluation/method.md on the committed
// catalogue and writes run.json and summary.md to a new folder under OUTPUT_DIR. The logic is in evaluation.ts.

/** Where runs are written, relative to the repo root: generated runs only, committed and never edited by hand. */
const OUTPUT_DIR = 'evaluation'

import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Catalogue } from '../src/recommender/catalogue.ts'
import { UP_NEXT_SIZE } from '../src/recommender/queue.ts'
import { SCORE } from '../src/recommender/scoring.ts'
import { evaluate, SCENARIOS, summarise, type RunFile } from './evaluation.ts'

/** How many times every scenario runs; the outputs must be identical. */
const PASSES = 2

const root = fileURLToPath(new URL('..', import.meta.url))
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()

const catalogue = JSON.parse(readFileSync(join(root, 'data/catalogue.json'), 'utf8')) as Catalogue
const outputs = Array.from({ length: PASSES }, () => evaluate(catalogue))
const identical = outputs.every((o) => JSON.stringify(o) === JSON.stringify(outputs[0]))

const now = new Date()
const date = now.toISOString().slice(0, 10)
const commit = git('rev-parse', '--short', 'HEAD')
const run: RunFile = {
  generatedAt: now.toISOString(),
  date,
  commit,
  uncommittedChanges: git('status', '--porcelain', '--', '.', `:!${OUTPUT_DIR}`) !== '',
  catalogue: { generatedAt: catalogue.generatedAt, tracks: catalogue.tracks.length, recommendable: catalogue.tracks.filter((t) => !t.isTopTrack).length },
  settings: { SCORE, upNextSize: UP_NEXT_SIZE },
  scenarios: SCENARIOS,
  determinism: { passes: PASSES, identical },
  results: outputs[0],
}

const folder = join(root, OUTPUT_DIR, `${date}-${commit}`)
mkdirSync(folder, { recursive: true })
writeFileSync(join(folder, 'run.json'), `${JSON.stringify(run, null, 2)}\n`)
writeFileSync(join(folder, 'summary.md'), summarise(run))

console.log(`Wrote ${relative(root, folder)}/ (run.json, summary.md)`)
for (const v of run.results.verdicts) console.log(`  ${v.pass ? 'PASS' : 'FAIL'}  ${v.check}`)
console.log(`  ${identical ? 'PASS' : 'FAIL'}  Determinism`)
if (!identical) process.exitCode = 1
