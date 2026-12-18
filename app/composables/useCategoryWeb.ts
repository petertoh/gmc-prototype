// Shared between ProjectsConstellation (which publishes the category node
// positions once they're placed) and ProjectsConstellationMini (which draws them).
// Points are normalized (0-1) relative to the constellation canvas.
export default function () {
  return useState<{ points: WebPoint[]; aspectRatio: number }>(
    'categoryWeb',
    () => ({ points: [], aspectRatio: 1 }),
  )
}
