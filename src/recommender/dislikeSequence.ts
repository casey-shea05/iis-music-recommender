// The dislike sequence: remove Now playing, top up Up next, then steer it. Pure TypeScript: no React, no Spotify.
// The app (usePlayback) and the evaluation script (scripts/evaluate.ts) both run it, so the script tests the real behaviour.

import type { Catalogue, CatalogueTrack } from './catalogue.ts'
import { effects, type Dislike } from './dislikes.ts'
import { dropExcluded, nowPlaying, remove, removeHeard, topUp, type Chooser, type Queue } from './queue.ts'
import { score, tasteProfile } from './scoring.ts'
import { swap } from './swap.ts'

/** Swaps conflicting unheard Up next tracks for better ones. Run after a dislike, and again after one is removed. */
export type Steer<T> = (queue: Queue<T>, heard: readonly T[]) => Queue<T>

/**
 * The swap rule bound to the catalogue and the current effects. `getDislikes` and `isExcluded` are read on every
 * call, so the steer follows the user's reasons without being rebuilt.
 */
export function scoringSteer(
  catalogue: { profile: Catalogue['profile']; tracks: readonly CatalogueTrack[] },
  getDislikes: () => readonly Dislike[],
  isExcluded: (track: CatalogueTrack) => boolean,
): Steer<CatalogueTrack> {
  const profile = tasteProfile(catalogue)
  const topArtistIds = new Set(catalogue.profile.topArtists.map((a) => a.id))
  return (queue, heard) =>
    swap(queue, heard, effects(getDislikes()), isExcluded, catalogue.tracks, (t, adjustments) =>
      score(t, profile, topArtistIds, adjustments))
}

export type DislikeResult<T> = {
  /** Now playing removed, Up next topped up and steered. Nothing at the cursor means nothing is left to play. */
  queue: Queue<T>
  /** Heard without the removed track (a replayed track can be disliked). */
  heard: readonly T[]
  /** The queue just before the steer: Now playing removed and Up next topped up. */
  beforeSwap: Queue<T>
}

/**
 * Removes Now playing from the queue and from Heard, tops up and steers, so a dislike is one queue change. Unheard
 * Up next tracks that `isExcluded` (e.g. a newly blocked artist) are dropped first. Record the dislike before
 * calling, so the chooser and the steer see it. Without a steer, the topped-up queue is returned unsteered.
 */
export function dislikeNowPlaying<T extends { id: string }>(
  queue: Queue<T>,
  heard: readonly T[],
  { choose, steer, isExcluded }: { choose: Chooser<T>; steer?: Steer<T>; isExcluded?: (track: T) => boolean },
): DislikeResult<T> {
  const removed = nowPlaying(queue)
  const current = isExcluded ? dropExcluded(queue, heard, isExcluded, choose) : queue
  const heardAfter = removed ? removeHeard(heard, removed.id) : heard
  const beforeSwap = topUp(remove(current, current.cursor), choose)
  const steered = steer && nowPlaying(beforeSwap) ? steer(beforeSwap, heardAfter) : beforeSwap
  return { queue: steered, heard: heardAfter, beforeSwap }
}
