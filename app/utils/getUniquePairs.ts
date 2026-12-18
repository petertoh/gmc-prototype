// Pairs every item with every other item exactly once (combinations, not
// permutations), so connecting each pair with a line produces a fully
// connected "web" with no duplicate lines.
export default function <T>(items: T[]): [T, T][] {
  const pairs: [T, T][] = []
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      pairs.push([items[i], items[j]])
    }
  }
  return pairs
}
