<template>
  <BaseListingItem
    v-if="publication"
    :label="label"
    tag="Publication"
    :is-impossible="publication.isImpossibleProject"
  >
    <BaseListingItemTitle
      :to="
        publication.isImpossibleProject
          ? `/impossible-projects/publications/${publication.slug}`
          : publication.link
      "
      :is-impossible="publication.isImpossibleProject"
    >
      {{ publication.title }}
    </BaseListingItemTitle>

    <BaseListingItemParagraph v-if="publication.publicationDate">
      <BaseHoverLabel hoverText="Date">
        <BaseDate
          :date="{ dateFormat: 'year', startYear: publication.publicationDate }"
        />
      </BaseHoverLabel>
    </BaseListingItemParagraph>

    <BaseListingItemParagraph v-if="publication.publisher?.length">
      <BaseHoverLabel hoverText="Publisher">
        {{ publication.publisher?.map((p) => p.name).join(', ') }}
      </BaseHoverLabel>
    </BaseListingItemParagraph>

    <BaseListingItemNav v-if="publication.relatedProjects" :items="relatedTo" />
  </BaseListingItem>
</template>

<script lang="ts" setup>
const props = defineProps<{
  label?: string
  publication: Extract<
    NonNullable<ProjectQueryResult>['related'][number],
    { _type: 'publication' }
  >
}>()

const { relatedTo } = useUseRelatedItemNav({
  relatedProjects: props.publication.relatedProjects,
})
</script>

<style></style>
