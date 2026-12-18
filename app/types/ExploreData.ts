import type { RouteLocationRaw } from 'vue-router'

// Shape of `ExploreQueryResult` once the `useAsyncData` transform in
// app/pages/index.vue has run: each path's `works.byProject` is shuffled and
// flattened from an array of per-project work arrays into a single flat
// array of works (instead of an array of arrays), and every work appears
// only once across all paths (no nulls, no duplicates).
type ExplorePath = NonNullable<NonNullable<ExploreQueryResult>['paths']>[number]

type ExploreSlideLink = {
  slideLink: RouteLocationRaw
}

type ExploreWork = NonNullable<
  NonNullable<ExplorePath['works']['byProject']>[number]
>[number] &
  ExploreSlideLink

export type ExploreData = {
  title: NonNullable<ExploreQueryResult>['title']
  paths: Array<
    Omit<ExplorePath, 'works'> &
      ExploreSlideLink & {
        works: Array<ExploreWork>
      }
  > | null
} | null
