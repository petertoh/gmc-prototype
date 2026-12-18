type RelatedItem = { _id: string; _type: string }

// Splits a list of related items into events, publications and works.
// Items are unique by `_id`, and `excludeId` (usually the current page's own
// document) is left out.
export default function <T extends RelatedItem>(
  related: MaybeRefOrGetter<readonly T[] | null | undefined>,
  excludeId?: MaybeRefOrGetter<string | undefined>,
) {
  const items = computed(() => {
    const exclude = toValue(excludeId)
    const seen = new Set<string>()
    return (toValue(related) || []).filter((item) => {
      if (item._id === exclude || seen.has(item._id)) return false
      seen.add(item._id)
      return true
    })
  })

  const ofType = <K extends T['_type']>(type: K) =>
    computed(() =>
      items.value.filter(
        (item): item is Extract<T, { _type: K }> => item._type === type,
      ),
    )

  return {
    relatedEvents: ofType('event'),
    relatedPublications: ofType('publication'),
    relatedWorks: ofType('thirdPartyWork'),
  }
}
