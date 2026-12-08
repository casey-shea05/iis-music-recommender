// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { makeTrack } from '../src/testFixtures.tsx'
import type { Adjustment } from '../src/recommender/dislikes.ts'
import { classify } from './evaluation.ts'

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
