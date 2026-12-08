import { describe, expect, it } from 'vitest'
import { makeTrack } from '../testFixtures.tsx'
import type { Dislike } from './dislikes.ts'
import { dislikeNowPlaying, scoringSteer } from './dislikeSequence.ts'
import { catalogueChooser, upNext } from './queue.ts'

const at = (id: string, tempo: number) => makeTrack({ id, features: { tempo, energy: 0.5, valence: 0.5, acousticness: 0.5 } })

describe('dislikeNowPlaying with the scoring steer', () => {
  it('removes Now playing from the queue and Heard, tops up, then swaps a conflicting Up next track', () => {
    // The profile is the fixture default (120 BPM). "Too slow" on Alpha (100 BPM) asks for faster than 100.
    const [x, alpha, c, slow, fast] = [at('x', 120), at('alpha', 100), at('c', 120), at('slow', 90), at('fast', 110)]
    const fresh = ['f1', 'f2', 'f3', 'f4'].map((id) => at(id, 120))
    const catalogue = { profile: { features: makeTrack({ id: 'p' }).features, topArtists: [] }, tracks: [x, alpha, c, slow, fast, ...fresh] }
    const dislikes: Dislike[] = [{ track: alpha, reasons: [{ kind: 'feature', feature: 'tempo', direction: 'higher' }] }]
    const isExcluded = (t: { id: string }) => dislikes.some((d) => d.track.id === t.id)

    const result = dislikeNowPlaying({ tracks: [x, alpha, c, slow], cursor: 1 }, [x, alpha], {
      choose: catalogueChooser(fresh),
      steer: scoringSteer(catalogue, () => dislikes, isExcluded),
    })

    expect(result.heard.map((t) => t.id)).toEqual(['x'])
    expect(upNext(result.beforeSwap).map((t) => t.id)).toEqual(['slow', 'f1', 'f2', 'f3', 'f4'])
    expect(result.queue.tracks.map((t) => t.id)).toEqual(['x', 'c', 'fast', 'f1', 'f2', 'f3', 'f4'])
    expect(result.queue.cursor).toBe(1)
  })
})
