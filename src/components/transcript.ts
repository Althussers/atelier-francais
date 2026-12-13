// Align words using the fewest insertions, deletions or substitutions. Keep
// apostrophes within French tokens. This compares strings, never phonemes.
const tokens = (s: string) =>
  s
    .normalize('NFC')
    .replaceAll('’', "'")
    .toLowerCase()
    .match(/[\p{L}\d]+(?:['-][\p{L}\d]+)*/gu) || []

export function differences(target: string, transcript: string) {
  const a = tokens(target),
    b = tokens(transcript)
  const table = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => i + j),
  )
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      table[i][j] = Math.min(
        table[i - 1][j] + 1,
        table[i][j - 1] + 1,
        table[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]),
      )
    }
  }
  const edits: { before: string; after: string }[] = []
  let i = a.length,
    j = b.length
  while (i || j) {
    if (i && j && a[i - 1] === b[j - 1]) {
      i--
      j--
      continue
    }
    if (i && j && table[i][j] === table[i - 1][j - 1] + 1)
      edits.push({ before: a[--i], after: b[--j] })
    else if (i && table[i][j] === table[i - 1][j] + 1) edits.push({ before: a[--i], after: '' })
    else edits.push({ before: '', after: b[--j] })
  }
  return edits.reverse()
}
