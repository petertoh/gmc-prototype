type ExplorePathResult = NonNullable<
  NonNullable<ExploreQueryResult>['paths']
>[number]

const shuffle = <T>(items: T[]): T[] =>
  [...items].sort(() => Math.random() - 0.5)

// - Randomly shuffle the works within each path, flattening byProject
// from an array of per-project arrays into one flat array.
// - Skip works already in `seenWorkIds` so each work only appears once across
// all paths (earlier paths win). Pass the same set for every path of one
// result, and a new set for each fetch.
// - Add slide links for explore page navigation.
export const transformExplorePathData = (
  path: ExplorePathResult,
  seenWorkIds: Set<string>,
) => {
  const unique = <T extends { _id: string }>(works: (T | null)[]): T[] =>
    works.filter((w): w is T => {
      if (!w || seenWorkIds.has(w._id)) return false
      seenWorkIds.add(w._id)
      return true
    })

  return {
    ...path,
    slideLink: {
      name: 'index',
      query: {
        explorePath: path.slug,
        type: path._type,
        slug: path.slug,
      },
    },
    works: [
      ...unique(shuffle(path.works.byProject.flat(1))).map((work) => ({
        ...work,
        slideLink: {
          name: 'index',
          query: {
            explorePath: path.slug,
            type: work._type,
            slug: work.slug,
          },
        },
      })),
      ...unique(shuffle(path.works.byWorkType)).map((work) => ({
        ...work,
        slideLink: {
          name: 'index',
          query: {
            explorePath: path.slug,
            type: work._type,
            slug: work.slug,
          },
        },
      })),
    ],
  }
}

export default (data: ExploreQueryResult) => {
  if (!data) return null

  const seenWorkIds = new Set<string>()
  return {
    ...data,
    paths:
      data.paths?.map((path) => transformExplorePathData(path, seenWorkIds)) ??
      null,
  }
}
