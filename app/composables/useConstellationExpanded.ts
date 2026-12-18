// Whether the map column is expanded to the full page width. The default
// layout toggles it; ProjectsConstellation reacts by showing every node.
export default function () {
  return useState('constellationExpanded', () => false)
}
