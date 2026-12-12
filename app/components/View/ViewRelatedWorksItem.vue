<template>
  <BaseListingItem v-if="work" tag="Work">
    <BaseListingItemTitle
      :to="work.isImpossibleProject ? `/related/works/${work.slug}` : work.link"
      :is-impossible="work.isImpossibleProject"
    >
      {{ work.title }}
    </BaseListingItemTitle>

    <BaseListingItemParagraph v-if="work.dates">
      <BaseDate :date="work.dates" />
    </BaseListingItemParagraph>

    <BaseListingItemParagraph v-if="work.artist?.length">
      {{ work.artist?.map((p) => p.name).join(', ') }}
    </BaseListingItemParagraph>

    <BaseListingItemNav
      v-if="work.relatedProjects"
      :items="
        work.relatedProjects.map((p) => ({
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
  work: Extract<
    NonNullable<ProjectQueryResult>['related'][number],
    { _type: 'relatedProject' }
  >
}>()
</script>

<style></style>
