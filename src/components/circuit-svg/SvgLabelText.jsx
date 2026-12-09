/**
 * Renders SVG label text turning underscore subscripts (e.g. "I_T", "V_R2", "V_out", "I_in", "R_c")
 * into clean <tspan> subscripts so literal "_" characters never appear on circuit diagrams.
 */
export function renderSvgSubscripts(text) {
  if (text == null) return null
  const str = String(text)
  if (!str.includes('_')) return str

  const regex = /([A-Za-z0-9]+)_([A-Za-z0-9]+)/g
  const parts = []
  let lastIndex = 0
  let match
  let key = 0

  while ((match = regex.exec(str)) !== null) {
    if (match.index > lastIndex) {
      parts.push(str.slice(lastIndex, match.index))
    }
    const [, base, sub] = match
    parts.push(
      <tspan key={`b-${key}`}>{base}</tspan>,
      <tspan key={`s-${key}`} dy="2.5" fontSize="0.72em">
        {sub}
      </tspan>,
      <tspan key={`r-${key}`} dy="-2.5">
        {'\u200B'}
      </tspan>
    )
    key += 1
    lastIndex = regex.lastIndex
  }

  if (lastIndex < str.length) {
    parts.push(str.slice(lastIndex))
  }
  return parts
}
