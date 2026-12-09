/**
 * Deterministic Fisher-Yates option shuffle seeded by a string key (e.g. challenge_id + session).
 * Guarantees multiple-choice options are never stuck with the correct answer at index 0
 * while staying stable across React re-renders.
 *
 * @template T
 * @param {T[]} options
 * @param {string} seedKey
 * @returns {T[]}
 */
export function shuffleOptions(options, seedKey = '') {
  if (!Array.isArray(options) || options.length <= 1) return options || []

  // FNV-1a 32-bit hash of seedKey
  let hash = 2166136261
  const str = String(seedKey)
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  // Mulberry32 PRNG
  let a = hash >>> 0
  const nextRand = () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  const copy = [...options]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
