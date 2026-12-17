<template>
  <BaseListingItem v-if="work" :label="label" tag="Work">
    <BaseListingItemTitle
      :to="
        work.isImpossibleProject
          ? `/impossible-projects/works/${work.slug}`
          : work.link
      "
      :is-impossible="work.isImpossibleProject"
    >
      {{ work.title }}
    </BaseListingItemTitle>

    <BaseListingItemParagraph v-if="'dates' in work && work.dates">
      <BaseHoverLabel hoverText="Date">
        <BaseDate :date="work.dates" />
      </BaseHoverLabel>
    </BaseListingItemParagraph>

    <BaseListingItemParagraph v-if="'artist' in work && work.artist?.length">
      <BaseHoverLabel hoverText="Artist">
        {{ work.artist?.map((p) => p.name).join(', ') }}
      </BaseHoverLabel>
    </BaseListingItemParagraph>

    <BaseListingItemNav v-if="work.relatedProjects" :items="relatedTo" />
  </BaseListingItem>
</template>

<script lang="ts" setup>
const props = defineProps<{
  label?: string
  work: NonNullable<ProjectQueryResult>['related'][number] & {
    isImpossibleProject?: boolean
  }
}>()

const { relatedTo } = useUseRelatedItemNav({
  relatedProjects: props.work.relatedProjects,
})
</script>

<style></style>
