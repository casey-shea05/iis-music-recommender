// Pure steps of the evaluation: the scenarios, the measures and the summary, as fixed in
// submissions/presentation/evaluation/method.md. No file system or git: scripts/evaluate.ts does the I/O.
// It runs the app's own dislike sequence, chooser and steer, not copies of them. Next is built from the same queue
// functions the player uses.

import type { Catalogue, CatalogueTrack, Features } from '../src/recommender/catalogue.ts'
import { addDislike, adjustmentFor, effects, isExcluded, removeDislike, type Adjustment, type Direction, type Dislike, type Reason } from '../src/recommender/dislikes.ts'
import { dislikeNowPlaying, scoringSteer, type Steer } from '../src/recommender/dislikeSequence.ts'
import { createQueue, next, nowPlaying, recordHeard, topUp, upNext, type Chooser, type Queue } from '../src/recommender/queue.ts'
import { conflicts, FEATURE_NAMES, scoringChooser, type FeatureName } from '../src/recommender/scoring.ts'
import { isClosestFit } from '../src/recommender/swap.ts'
import { REASON_CHIPS } from '../src/utils/reasonChips.ts'

type Track = CatalogueTrack

// ── Chips ────────────────────────────────────────────────────────────────────────────────────────────────────────

type Chip = { label: string; feature: FeatureName; direction: Direction }

/** The 8 feature chips in the panel's order: Too slow, Too fast, Too mellow, ..., Too electronic. */
const CHIPS: Chip[] = REASON_CHIPS.flatMap(({ feature, sides }) => sides.map(({ label, direction }) => ({ label, feature, direction })))

function chip(label: string): Chip {
  const found = CHIPS.find((c) => c.label === label)
  if (!found) throw new Error(`No chip "${label}"`)
  return found
}

const reasonOf = ({ feature, direction }: Chip): Reason => ({ kind: 'feature', feature, direction })

// ── A session, driven the way the app drives it ──────────────────────────────────────────────────────────────────

/** Up next just before a swap and just after it. A swap replaces tracks in place, so positions line up. */
export type Swap = { before: Queue<Track>; after: Queue<Track> }

/**
 * One listening session on the app's own logic: the scoring chooser, the scoring steer and the dislike sequence,
 * with dislikes recorded before the queue changes, as the Reason panel does. No blocked artists.
 */
class Session {
  queue: Queue<Track>
  heard: readonly Track[] = []
  dislikes: Dislike[] = []
  /** How many tracks have been Now playing so far (track 1 is the first of a fresh session). */
  trackNumber = 1
  readonly catalogue: Catalogue
  readonly choose: Chooser<Track>
  readonly steer: Steer<Track>
  readonly excluded: (track: Track) => boolean

  /** A fresh session, as after Start new queue. */
  constructor(catalogue: Catalogue) {
    this.catalogue = catalogue
    this.excluded = (t) => isExcluded(t, this.dislikes, [])
    this.choose = scoringChooser(catalogue, () => this.dislikes)
    this.steer = scoringSteer(catalogue, () => this.dislikes, this.excluded)
    this.queue = topUp(createQueue([]), this.choose)
  }

  get nowPlaying(): Track {
    const track = nowPlaying(this.queue)
    if (!track) throw new Error('Nothing is playing')
    return track
  }

  get effects(): Adjustment[] {
    return effects(this.dislikes)
  }

  /** Next, as the player does it: the track left is Heard and Up next tops up. */
  playNext(): void {
    const left = this.nowPlaying
    const moved = next(this.queue)
    if (moved === this.queue) throw new Error('End of the queue')
    this.queue = topUp(moved, this.choose)
    this.heard = recordHeard(this.heard, left)
    this.trackNumber++
  }

  /** Dislikes Now playing with these reasons: the track leaves, Up next tops up and is steered, the next track plays. */
  dislike(reasons: Reason[]): Swap {
    this.dislikes = addDislike(this.dislikes, { track: this.nowPlaying, reasons })
    const result = dislikeNowPlaying(this.queue, this.heard, { choose: this.choose, steer: this.steer, isExcluded: this.excluded })
    this.queue = result.queue
    this.heard = result.heard
    this.trackNumber++
    return { before: result.beforeSwap, after: result.queue }
  }

  /** Removes a dislike and re-steers without moving the queue, as the Dislikes panel does. */
  removeDislike(trackId: string): Swap {
    this.dislikes = removeDislike(this.dislikes, trackId)
    const before = this.queue
    this.queue = this.steer(this.queue, this.heard)
    return { before, after: this.queue }
  }

  /** Unheard Up next tracks that go against at least one current effect. */
  closestFits(): number {
    return upNext(this.queue).filter((t) => isClosestFit(this.queue, this.heard, this.effects, t)).length
  }

  /** A copy to branch from: queue, Heard and dislikes are immutable values, so sharing them is safe. */
  fork(): Session {
    const copy = new Session(this.catalogue)
    Object.assign(copy, { queue: this.queue, heard: this.heard, dislikes: this.dislikes, trackNumber: this.trackNumber })
    return copy
  }
}

// ── Measures ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** On the side of every threshold that the adjustments ask for. */
const fitsAll = (track: Track, adjustments: readonly Adjustment[]) => !conflicts(track.features, adjustments)

export type Outcome = 'fitting swap' | 'compromise swap' | 'kept'
export type Classified = { position: number; track: string; outcome: Outcome; replacement: string | null }

/**
 * The outcome of each Up next track that went against `adjustments` just before the swap (position 1 is the first
 * Up next track): replaced by a track that fits them all, replaced by one that still conflicts, or kept.
 */
export function classify({ before, after }: Swap, adjustments: readonly Adjustment[]): Classified[] {
  const replacements = upNext(after)
  return upNext(before).flatMap((track, i): Classified[] => {
    if (fitsAll(track, adjustments)) return []
    const replacement = replacements[i]
    const position = i + 1
    if (replacement.id === track.id) return [{ position, track: track.id, outcome: 'kept', replacement: null }]
    const outcome = fitsAll(replacement, adjustments) ? 'fitting swap' : 'compromise swap'
    return [{ position, track: track.id, outcome, replacement: replacement.id }]
  })
}

/** The tracks a swap brought into Up next. */
const swappedIn = ({ before, after }: Swap) => upNext(after).filter((t, i) => upNext(before)[i]?.id !== t.id)

const count = (outcomes: Classified[], outcome: Outcome) => outcomes.filter((o) => o.outcome === outcome).length
const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length

/** Percentage of recommendable tracks with a lower value of the feature. */
function percentile(catalogue: Catalogue, feature: FeatureName, value: number): number {
  const values = catalogue.tracks.filter((t) => !t.isTopTrack).map((t) => t.features[feature])
  return Math.round((100 * values.filter((v) => v < value).length) / values.length)
}

type Snapshot = { id: string; title: string; features: Features }
const snap = ({ id, title, features }: Track): Snapshot => ({ id, title, features })
const snapSwap = ({ before, after }: Swap) => ({ upNextBefore: upNext(before).map(snap), upNextAfter: upNext(after).map(snap) })

/** A reason, what it asks for (its threshold is the disliked track's own value) and that value's percentile. */
type Threshold = { reason: string; adjustment: Adjustment; percentile: number }

function threshold(catalogue: Catalogue, track: Track, c: Chip): Threshold {
  const adjustment = adjustmentFor(track, reasonOf(c))!
  return { reason: c.label, adjustment, percentile: percentile(catalogue, c.feature, adjustment.threshold) }
}

/** Plays forward from a new session until track `n` is Now playing. */
function newSessionAt(catalogue: Catalogue, n: number): Session {
  const session = new Session(catalogue)
  while (session.trackNumber < n) session.playNext()
  return session
}

/** Now playing and the 9 tracks that play after it. */
function nextTen(session: Session): Track[] {
  const tracks = [session.nowPlaying]
  for (let i = 0; i < 9; i++) {
    session.playNext()
    tracks.push(session.nowPlaying)
  }
  return tracks
}

// ── S1: a single reason ──────────────────────────────────────────────────────────────────────────────────────────

const S1_TRACKS = 10

/** `nextTen` holds track ids; their features are in the committed catalogue. */
type S1Baseline = { track: number; disliked: Snapshot; upNextBefore: Snapshot[]; upNextAfter: Snapshot[]; nextTen: string[] }
type S1Run = {
  track: number
  disliked: Snapshot
  threshold: Threshold
  upNextBefore: Snapshot[]
  upNextAfter: Snapshot[]
  outcomes: Classified[]
  /** Mean of the feature across Up next, reason run minus baseline, positive when it moved the way the reason asked. */
  shift: number
  /** Ids of the 10 tracks that play after the dislike. */
  nextTen: string[]
  /** Of the 10 tracks that play after the dislike, how many fit the threshold: in this run and in the baseline. */
  nextTenFit: { reason: number; baseline: number }
}

function runS1(catalogue: Catalogue): { baselines: S1Baseline[]; runs: S1Run[] } {
  const baselines: S1Baseline[] = []
  const runs: S1Run[] = []
  for (let n = 1; n <= S1_TRACKS; n++) {
    const base = newSessionAt(catalogue, n)
    const disliked = base.nowPlaying
    const baseSwap = base.dislike([])
    const baseTen = nextTen(base)
    baselines.push({ track: n, disliked: snap(disliked), ...snapSwap(baseSwap), nextTen: baseTen.map((t) => t.id) })

    for (const c of CHIPS) {
      const session = newSessionAt(catalogue, n)
      if (session.nowPlaying.id !== disliked.id) throw new Error('A new session did not start the same way twice')
      const t = threshold(catalogue, disliked, c)
      const { adjustment } = t
      const swap = session.dislike([reasonOf(c)])
      const ten = nextTen(session)
      const meanOf = (q: Queue<Track>) => mean(upNext(q).map((track) => track.features[c.feature]))
      runs.push({
        track: n,
        disliked: snap(disliked),
        threshold: t,
        ...snapSwap(swap),
        outcomes: classify(swap, [adjustment]),
        shift: (c.direction === 'higher' ? 1 : -1) * (meanOf(swap.after) - meanOf(baseSwap.after)),
        nextTen: ten.map((t) => t.id),
        nextTenFit: {
          reason: ten.filter((track) => fitsAll(track, [adjustment])).length,
          baseline: baseTen.filter((track) => fitsAll(track, [adjustment])).length,
        },
      })
    }
  }
  return { baselines, runs }
}

// ── S3 and S3-spaced: stacked reasons and recovery ───────────────────────────────────────────────────────────────

/**
 * Each stack gives three reasons on these features, in this order. Which chip is given depends on the disliked track:
 * a reason asks for one side of the track's own value, so it pushes away from the taste profile only when the profile
 * lies on the other side. The away stack picks the chip whose side excludes the profile, the toward stack the chip
 * whose side contains it.
 */
const STACK_FEATURES: FeatureName[] = ['energy', 'acousticness', 'tempo']
type Stack = 'away' | 'toward'

/** The chip on `feature` that pushes `stack` relative to the profile, measured from the disliked track's value. */
export function chipFor(feature: FeatureName, stack: Stack, trackValue: number, profileValue: number): Chip {
  // Asking for `higher` contains the profile when the profile sits above the track (a tie counts as above).
  const toward: Direction = profileValue >= trackValue ? 'higher' : 'lower'
  const direction: Direction = stack === 'toward' ? toward : toward === 'higher' ? 'lower' : 'higher'
  return CHIPS.find((c) => c.feature === feature && c.direction === direction)!
}

/** Plain plays between dislikes: S3 dislikes tracks 1, 2 and 3; S3-spaced dislikes tracks 1, 4 and 7. */
const PATTERNS = { consecutive: 0, spaced: 2 } as const

type S3Step = {
  track: number
  disliked: Snapshot
  threshold: Threshold
  upNextBefore: Snapshot[]
  upNextAfter: Snapshot[]
  /** Against every effect in force after this dislike. */
  outcomes: Classified[]
  broughtIn: string[]
  closestFits: number
}
type S3Removal = {
  removed: number
  upNextBefore: Snapshot[]
  upNextAfter: Snapshot[]
  closestFitsBefore: number
  closestFitsAfter: number
  /** Against the remaining effects. */
  outcomes: Classified[]
  /** Remaining Closest fits swapped for a track that fits every remaining reason. */
  replaced: number
  /** Up next tracks a swap brought in while the removed reason was in effect, still there after the removal. */
  leftover: string[]
}
type S3Run = { stack: Stack; pattern: keyof typeof PATTERNS; steps: S3Step[]; removals: S3Removal[] }

function runS3(catalogue: Catalogue, stack: Stack, pattern: keyof typeof PATTERNS): S3Run {
  const session = new Session(catalogue)
  const steps: S3Step[] = STACK_FEATURES.map((feature, i) => {
    if (i > 0) for (let p = 0; p < PATTERNS[pattern]; p++) session.playNext()
    const track = session.trackNumber
    const disliked = session.nowPlaying
    const c = chipFor(feature, stack, disliked.features[feature], catalogue.profile.features[feature])
    const swap = session.dislike([reasonOf(c)])
    return {
      track,
      disliked: snap(disliked),
      threshold: threshold(catalogue, disliked, c),
      ...snapSwap(swap),
      outcomes: classify(swap, session.effects),
      broughtIn: swappedIn(swap).map((t) => t.id),
      closestFits: session.closestFits(),
    }
  })
  const removals = steps.map((step, i): S3Removal => {
    const branch = session.fork()
    const closestFitsBefore = branch.closestFits()
    const swap = branch.removeDislike(step.disliked.id)
    const inEffect = new Set(steps.slice(i).flatMap((s) => s.broughtIn))
    const outcomes = classify(swap, branch.effects)
    return {
      removed: i + 1,
      ...snapSwap(swap),
      closestFitsBefore,
      closestFitsAfter: branch.closestFits(),
      outcomes,
      replaced: count(outcomes, 'fitting swap'),
      leftover: upNext(branch.queue).filter((t) => inEffect.has(t.id)).map((t) => t.id),
    }
  })
  return { stack, pattern, steps, removals }
}

// ── Override: two reasons on the same feature ────────────────────────────────────────────────────────────────────

type OverrideRun = {
  first: Threshold
  latest: Threshold
  upNextBefore: Snapshot[]
  upNextAfter: Snapshot[]
  /** Against the latest reason. */
  outcomes: Classified[]
  /** Tracks the second swap brought in, and how many of them fit the latest reason. */
  swappedIn: number
  fitLatest: number
  /** The effects on the feature after both dislikes. */
  effectsOnFeature: Adjustment[]
  /** A single effect on the feature, in the latest reason's direction and at its threshold. */
  latestWins: boolean
}

function runOverride(catalogue: Catalogue, first: Chip, latest: Chip): OverrideRun {
  const session = new Session(catalogue)
  const firstThreshold = threshold(catalogue, session.nowPlaying, first)
  session.dislike([reasonOf(first)])
  const latestThreshold = threshold(catalogue, session.nowPlaying, latest)
  const swap = session.dislike([reasonOf(latest)])
  const swapped = swappedIn(swap)
  const { adjustment } = latestThreshold
  const effectsOnFeature = session.effects.filter((e) => e.feature === latest.feature)
  return {
    first: firstThreshold,
    latest: latestThreshold,
    ...snapSwap(swap),
    outcomes: classify(swap, [adjustment]),
    swappedIn: swapped.length,
    fitLatest: swapped.filter((t) => fitsAll(t, [adjustment])).length,
    effectsOnFeature,
    latestWins: effectsOnFeature.length === 1 && effectsOnFeature[0].direction === adjustment.direction && effectsOnFeature[0].threshold === adjustment.threshold,
  }
}

// ── All scenarios and the verdicts ───────────────────────────────────────────────────────────────────────────────

type Verdict = { check: string; scenario: string; pass: boolean; detail: string }

export type Results = {
  profilePercentiles: Record<FeatureName, number>
  s1: ReturnType<typeof runS1>
  s3: S3Run[]
  override: OverrideRun[]
  verdicts: Verdict[]
}

export const SCENARIOS = [
  { id: 'S1', description: `For each of the first ${S1_TRACKS} tracks of a fresh session, dislike it with each of the 8 feature chips (80 runs), plus one no-reason baseline per track.` },
  { id: 'S3', description: 'Three stacked reasons on tracks 1, 2 and 3, on intensity, acoustic and tempo in that order. Each chip is chosen from the disliked track so that it pushes away from the taste profile (away stack) or towards it (toward stack). Then three branches each remove one dislike.' },
  { id: 'S3-spaced', description: 'As S3, with the dislikes on tracks 1, 4 and 7.' },
  { id: 'Override', description: 'Dislike track 1 with one side of a chip pair and track 2 with the other, for all 4 features in both orders (8 runs).' },
]

const ratio = (part: number, whole: number) => (whole === 0 ? null : part / whole)

/** Of the 10 tracks after each dislike, how many fit, summed over the runs: after the reason and after the baseline. */
const nextTenFit = (runs: S1Run[]) => ({
  reason: runs.reduce((sum, r) => sum + r.nextTenFit.reason, 0),
  baseline: runs.reduce((sum, r) => sum + r.nextTenFit.baseline, 0),
})

function recoveryVerdict(check: string, scenario: string, runs: S3Run[]): Verdict {
  const pass = runs.some((r) => r.removals.some((m) => m.replaced > 0))
  const detail = runs.map((r) => `${r.stack} ${r.removals.map((m) => m.replaced).join(', ')}`).join('; ')
  return { check, scenario, pass, detail: `Closest fits replaced by removing dislike 1, 2 and 3: ${detail} (pass mark: at least one in either stack).` }
}

function verdicts(s1: S1Run[], s3: S3Run[], override: OverrideRun[]): Verdict[] {
  const all = s1.flatMap((r) => r.outcomes)
  const fitting = count(all, 'fitting swap')
  const swapped = fitting + count(all, 'compromise swap')
  const steering = ratio(fitting, swapped)
  const { reason: reasonFit, baseline: baselineFit } = nextTenFit(s1)
  const overrideFit = override.reduce((sum, r) => sum + r.fitLatest, 0)
  const overrideSwapped = override.reduce((sum, r) => sum + r.swappedIn, 0)
  const overrideRatio = ratio(overrideFit, overrideSwapped)
  const latestWins = override.filter((r) => r.latestWins).length
  return [
    {
      check: 'Steering', scenario: 'S1', pass: steering !== null && steering > 0.5,
      detail: `${fitting} of ${swapped} swapped-in tracks fit (${steering === null ? 'no swaps' : steering.toFixed(2)}; pass mark: more than 0.5).`,
    },
    {
      check: 'Persistence', scenario: 'S1', pass: reasonFit > baselineFit,
      detail: `${reasonFit} of ${s1.length * 10} next tracks fit after the reason, against ${baselineFit} after the baseline (pass mark: more after the reason).`,
    },
    recoveryVerdict('Recovery', 'S3', s3.filter((r) => r.pattern === 'consecutive')),
    recoveryVerdict('Recovery when spaced', 'S3-spaced', s3.filter((r) => r.pattern === 'spaced')),
    {
      check: 'Override', scenario: 'Override', pass: overrideRatio !== null && overrideRatio > 0.5 && latestWins === override.length,
      detail: `${overrideFit} of ${overrideSwapped} swapped-in tracks fit the latest reason (${overrideRatio === null ? 'no swaps' : overrideRatio.toFixed(2)}; pass mark: more than 0.5), and ${latestWins} of ${override.length} runs hold a single effect on the feature in the latest direction (pass mark: all).`,
    },
  ]
}

/** Runs every scenario once. Scoring has no randomness, so two calls should give identical results. */
export function evaluate(catalogue: Catalogue): Results {
  const s1 = runS1(catalogue)
  const s3 = (['consecutive', 'spaced'] as const).flatMap((pattern) => (['away', 'toward'] as const).map((stack) => runS3(catalogue, stack, pattern)))
  const override = REASON_CHIPS.flatMap(({ sides: [a, b] }) => [[a, b], [b, a]]).map(([first, latest]) => runOverride(catalogue, chip(first.label), chip(latest.label)))
  const profilePercentiles = Object.fromEntries(FEATURE_NAMES.map((f) => [f, percentile(catalogue, f, catalogue.profile.features[f])])) as Record<FeatureName, number>
  return { profilePercentiles, s1, s3, override, verdicts: verdicts(s1.runs, s3, override) }
}

// ── The run file and its summary ─────────────────────────────────────────────────────────────────────────────────

export type RunFile = {
  generatedAt: string
  date: string
  commit: string
  /** True if the working tree had uncommitted changes (outside evaluation/) when the run was made. */
  uncommittedChanges: boolean
  catalogue: { generatedAt: string; tracks: number; recommendable: number }
  settings: { SCORE: object; upNextSize: number }
  scenarios: typeof SCENARIOS
  determinism: { passes: number; identical: boolean }
  results: Results
}

const UNITS: Record<FeatureName, string> = { tempo: ' BPM', energy: '', valence: '', acousticness: '' }
const value = (feature: FeatureName, v: number) => `${v.toFixed(feature === 'tempo' ? 1 : 3)}${UNITS[feature]}`
const signed = (feature: FeatureName, v: number) => `${v >= 0 ? '+' : '−'}${value(feature, Math.abs(v))}`

function table(header: string[], rows: (string | number)[][]): string {
  return [header, header.map(() => '---'), ...rows].map((r) => `| ${r.join(' | ')} |`).join('\n')
}

/** The generated summary.md, in the order method.md gives: verdicts, S1, S3, Override. */
export function summarise(run: RunFile): string {
  const { results } = run
  const determinism: Verdict = {
    check: 'Determinism', scenario: 'all', pass: run.determinism.identical,
    detail: `${run.determinism.passes} passes gave ${run.determinism.identical ? 'identical' : 'different'} output (pass mark: identical).`,
  }

  const s1Rows = CHIPS.map((c) => {
    const runs = results.s1.runs.filter((r) => r.threshold.reason === c.label)
    const outcomes = runs.flatMap((r) => r.outcomes)
    const fit = nextTenFit(runs)
    return [
      c.label,
      count(outcomes, 'fitting swap'), count(outcomes, 'compromise swap'), count(outcomes, 'kept'),
      signed(c.feature, mean(runs.map((r) => r.shift))),
      `${fit.reason} / ${fit.baseline}`,
    ]
  })
  const allOutcomes = results.s1.runs.flatMap((r) => r.outcomes)
  const allFit = nextTenFit(results.s1.runs)
  s1Rows.push([
    '**Total**',
    count(allOutcomes, 'fitting swap'), count(allOutcomes, 'compromise swap'), count(allOutcomes, 'kept'),
    'n/a (units differ)',
    `${allFit.reason} / ${allFit.baseline}`,
  ])

  const s3Rows = results.s3.map((r) => [
    r.stack, `${r.pattern} (tracks ${r.steps.map((s) => s.track).join(', ')})`,
    r.steps.map((s) => s.threshold.reason).join(', '),
    ...r.steps.map((s) => s.closestFits),
    ...r.removals.map((m) => `${m.closestFitsAfter} / ${m.replaced} / ${m.leftover.length}`),
  ])

  const overrideRows = results.override.map((r) => [
    r.first.reason, r.latest.reason,
    `${r.fitLatest} of ${r.swappedIn}`,
    r.effectsOnFeature.map((e) => `${e.direction} than ${value(e.feature, e.threshold)}`).join('; ') || 'none',
  ])

  return `# Evaluation run ${run.date}-${run.commit}

Generated by \`npm run evaluate\` at ${run.generatedAt}; never edited by hand. The method, scenarios and pass marks are in \`submissions/presentation/evaluation/method.md\`, and every run's Up next is in \`run.json\` beside this file.

- **Code:** commit \`${run.commit}\`${run.uncommittedChanges ? ', with uncommitted changes' : ''}
- **Catalogue:** generated ${run.catalogue.generatedAt.slice(0, 10)}, ${run.catalogue.tracks} tracks (${run.catalogue.recommendable} recommendable)
- **Settings:** Up next size ${run.settings.upNextSize}; \`SCORE\` ${JSON.stringify(run.settings.SCORE)}
- **Taste profile percentiles** (share of recommendable tracks below it): ${FEATURE_NAMES.map((f) => `${f} ${results.profilePercentiles[f]}`).join(', ')}

## Verdicts

${[...results.verdicts, determinism].map((v) => `- **${v.check}** (${v.scenario}): **${v.pass ? 'PASS' : 'FAIL'}**. ${v.detail}`).join('\n')}

## S1: a single reason

Summed over the first ${S1_TRACKS} tracks of a fresh session (10 runs per chip). The shift is the mean of the chip's feature across Up next after the dislike, reason run minus baseline, averaged over the 10 runs; positive means it moved the way the reason asked. Fits in the next 10 counts, of the 10 tracks played after the dislike, those on the asked-for side of the threshold (out of 100 per chip).

${table(['Chip', 'Fitting swaps', 'Compromise swaps', 'Kept', 'Shift in mean vs baseline', 'Fits in next 10 (reason / baseline)'], s1Rows)}

## S3: stacked reasons and recovery

Each stack gives reasons on intensity, acoustic and tempo, in that order, choosing each chip from the disliked track so that it pushes away from the taste profile (away) or towards it (toward). Closest fits are unheard Up next tracks (out of ${run.settings.upNextSize}) that go against at least one current effect. Each removal cell reads **Closest fits after the removal / replaced / leftover tracks**.

${table(['Stack', 'Dislikes on', 'Reasons given', 'Closest fits after 1', 'after 2', 'after 3', 'Remove dislike 1', 'Remove dislike 2', 'Remove dislike 3'], s3Rows)}

## Override: two reasons on the same feature

Track 1 is disliked with the first reason and track 2 with the latest. Swapped-in tracks are those the second dislike brought into Up next.

${table(['First reason', 'Latest reason', 'Swapped-in tracks fitting the latest reason', 'Effects on the feature'], overrideRows)}
`
}
