// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { makeTrack } from '../src/testFixtures.tsx'
import type { Adjustment } from '../src/recommender/dislikes.ts'
import { chipFor, classify } from './evaluation.ts'

const at = (id: string, tempo: number) => makeTrack({ id, features: { tempo, energy: 0.5, valence: 0.5, acousticness: 0.5 } })

describe('classify', () => {
  it('gives each Up next track that conflicted just before the swap its outcome', () => {
    const faster: Adjustment[] = [{ feature: 'tempo', direction: 'higher', threshold: 100 }]
    const now = at('now', 120)
    const [kept, toFit, toCompromise, fine] = [at('kept', 90), at('toFit', 80), at('toCompromise', 85), at('fine', 120)]
    const before = { tracks: [now, kept, toFit, toCompromise, fine], cursor: 0 }
    const after = { tracks: [now, kept, at('fit', 110), at('compromise', 95), fine], cursor: 0 }

    expect(classify({ before, after }, faster)).toEqual([
      { position: 1, track: 'kept', outcome: 'kept', replacement: null },
      { position: 2, track: 'toFit', outcome: 'fitting swap', replacement: 'fit' },
      { position: 3, track: 'toCompromise', outcome: 'compromise swap', replacement: 'compromise' },
    ])
  })
})

describe('chipFor', () => {
  // A track more mellow than the profile: intensity 0.3 against a profile of 0.5.
  it('pushes away from the profile with the chip whose side leaves the profile out', () => {
    expect(chipFor('energy', 'away', 0.3, 0.5).label).toBe('Too intense')
  })

  it('pushes towards the profile with the chip whose side includes it', () => {
    expect(chipFor('energy', 'toward', 0.3, 0.5).label).toBe('Too mellow')
  })

  it('flips with the side of the profile the track sits on', () => {
    expect(chipFor('acousticness', 'away', 0.8, 0.6).label).toBe('Too electronic')
    expect(chipFor('acousticness', 'toward', 0.8, 0.6).label).toBe('Too acoustic')
    expect(chipFor('tempo', 'away', 90, 120).label).toBe('Too fast')
    expect(chipFor('tempo', 'toward', 90, 120).label).toBe('Too slow')
  })
})
