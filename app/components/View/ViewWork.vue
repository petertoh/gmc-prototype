<template>
  <div v-if="work" class="work">
    <ViewTitle component="div">Work</ViewTitle>
    <ViewPageTitle type="work">{{ work?.title }}</ViewPageTitle>

    <BaseProjectDetails
      :dates="work?.dates || undefined"
      :details="[
        {
          label: 'Category',
          value: work.project?.[0]?.category?.[0]?.name || '',
          to: work.project?.[0]?.category?.[0]?.slug
            ? `/works/${work.project?.[0]?.category?.[0]?.slug}`
            : undefined,
        },
        {
          label: 'Project',
          value: work.project?.[0]?.title || '',
          to: work.project?.[0]?.slug
            ? `/works/${work.project?.[0]?.category?.[0]?.slug || 'all'}/${work.project?.[0]?.slug}`
            : undefined,
        },
        {
          label: 'Type',
          value: work.workForm?.map((f) => f.name).join(', ') || '',
        },
      ]"
    />

    <div class="work__content">
      <div class="work__description">
        <BaseBlocks :blocks="work.description" />
      </div>

      <div class="work__media">
        <BaseFigure v-if="work.media?.[0]?.asset" :image="work.media[0]">
          <template #interaction>
            <LinkRevealMediaTarget
              :to="{ query: { zoom: work.media?.[0]?.asset?._id || '' } }"
              :metadata="work.media?.[0]?.asset?.metadata"
              ariaLabel="Zoom"
            />
          </template>
        </BaseFigure>

        <BaseFigure
          v-for="(media, index) in work.media?.slice(1)"
          :key="media._key"
          :image="media"
        >
          <template #interaction>
            <LinkRevealMediaTarget
              :to="{ query: { zoom: media?.asset?._id || '' } }"
              :metadata="media?.asset?.metadata"
              ariaLabel="Zoom"
            />
          </template>
        </BaseFigure>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  work: WorkPageQueryResult | null
}>()
</script>

<style scoped>
.work__content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--width-gutter-small);
  padding: 0 var(--width-gutter-small) var(--spacing-view-item);
}
.work__media {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-view-item);
}
</style>
