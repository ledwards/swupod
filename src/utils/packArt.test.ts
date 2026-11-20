// Spec: every pack image the pack-art helpers hand out is a real file under
// public/. A missing file 404s, PackOpeningAnimation's onError hides the
// <img>, and the pack renders as an empty slot. That is what Icons (IC27)
// packs did in Chaos Sealed before their art landed: a set without art falls
// back to /pack-images/default-pack.png, which did not exist.
//
// Run: npx tsx --test src/utils/packArt.test.ts
import { describe, it } from 'node:test'
import assert from 'node:assert'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SET_CONFIGS, CHAOS_ONLY_SET_CONFIGS } from './setConfigs/index'
import { getPackImageUrl, getCyclingPackImageUrls, getRandomPackImageUrl } from './packArt'

const PUBLIC_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'public')
const onDisk = (url: string) => existsSync(join(PUBLIC_DIR, url))

// Every code a pool or a Chaos selection can carry: core sets, Chaos-only
// products, Carbonite editions, the GC 2026 event packs, and a code with no
// art at all (the next scaffolded set, before its renders are sourced).
const CODES = [
  ...Object.keys(SET_CONFIGS),
  ...Object.keys(CHAOS_ONLY_SET_CONFIGS),
  ...Object.keys(SET_CONFIGS).map(code => `${code}-CB`),
  'GC2026_SILVER',
  'GC2026_BLACK',
  'ZZZ',
]

describe('pack art files', () => {
  it('FIXED: the no-art fallback image exists (packs of a set without art were blank)', () => {
    assert.ok(onDisk(getPackImageUrl('ZZZ')), `missing ${getPackImageUrl('ZZZ')}`)
  })

  it('every pack image URL for every set code is a file in public/', () => {
    const missing = new Set<string>()
    for (const code of CODES) {
      const urls = [getPackImageUrl(code), getRandomPackImageUrl(code), ...getCyclingPackImageUrls(code, 8)]
      for (const url of urls) if (!onDisk(url)) missing.add(`${code} -> ${url}`)
    }
    assert.deepStrictEqual([...missing], [], `pack images that 404:\n${[...missing].join('\n')}`)
  })
})
