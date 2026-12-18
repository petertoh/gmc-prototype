// The whole graph laid out in a square (positions are 0-1 fractions, edges
// are index pairs into `points`). ProjectsConstellation publishes it and the
// expand button draws it.
export default function () {
  return useState<{ points: WebPoint[]; edges: [number, number][] }>(
    'overviewGraph',
    () => ({ points: [], edges: [] }),
  )
}
