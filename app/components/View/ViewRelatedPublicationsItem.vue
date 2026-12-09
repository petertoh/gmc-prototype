<template>
  <BaseListingItem v-if="publication" tag="Publication">
    <BaseListingItemTitle
      :to="
        publication.isImpossibleProject
          ? `/related/publications/${publication.slug}`
          : publication.link
      "
      :is-impossible="publication.isImpossibleProject"
    >
      {{ publication.title }}
    </BaseListingItemTitle>

    <BaseListingItemParagraph v-if="publication.publicationDate">
      <BaseDate
        :date="{ dateFormat: 'year', startYear: publication.publicationDate }"
      />
    </BaseListingItemParagraph>

    <BaseListingItemParagraph v-if="publication.publisher?.length">
      {{ publication.publisher?.map((p) => p.name).join(', ') }}
    </BaseListingItemParagraph>

    <BaseListingItemNav
      v-if="publication.relatedProjects"
      :items="
        publication.relatedProjects.map((p) => ({
          title: p.title,
          tag: 'Project',
          to: `/works/${p.category?.slug || 'all'}/${p.slug}`,
        }))
      "
    />
  </BaseListingItem>
</template>

<script lang="ts" setup>
defineProps<{
  publication: Extract<
    NonNullable<ProjectQueryResult>['related'][number],
    { _type: 'publication' }
  >
}>()
</script>

<style></style>
