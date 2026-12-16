<template>
  <div v-if="work" class="work">
    <h1 class="visually-hidden">{{ work.title }}</h1>

    <ViewBody>
      <BaseFigure v-if="work.media?.[0]?.asset" :image="work.media[0]">
        <template #interaction>
          <LinkRevealMediaTarget
            :to="{ query: { zoom: work.media?.[0]?.asset?._id || '' } }"
            :metadata="work.media?.[0]?.asset?.metadata"
            ariaLabel="Zoom"
          />
        </template>
        <template #customCaption>
          <div class="work__details">
            {{ work.title }}, <BaseDate :date="work.dates || undefined" /><br />
            {{ work.medium?.map((m) => m.name).join(', ') }}<br />
            {{ work.dimensions }}
          </div>
        </template>
      </BaseFigure>

      <div class="work__taxonomy">
        <div
          v-if="work.project?.[0]?.category?.length"
          class="work__taxonomy-item"
        >
          <span>Category: </span>
          <template v-for="project in work.project" :key="project._id">
            <NuxtLink
              v-for="category in project.category"
              :key="category._key || category.slug"
              :to="`/works/${category.slug}`"
              >{{ category.name }}</NuxtLink
            >
          </template>
        </div>
        <div v-if="work.project?.length" class="work__taxonomy-item">
          <span>Project: </span>
          <NuxtLink
            v-for="project in work.project"
            :key="project._id"
            :to="`/works/${project.category?.[0]?.slug || 'all'}/${project.slug}`"
          >
            {{ project.title }}
          </NuxtLink>
        </div>
      </div>
    </ViewBody>

    <ViewBody v-if="(work.media?.length || 0) > 1">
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
    </ViewBody>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  work: WorkPageQueryResult | null
}>()
</script>

<style scoped>
.work__details {
  margin-top: 0.5em;
  margin-bottom: 2em;
}
.work__taxonomy-item {
  padding-left: 1em;
  position: relative;
  &:before {
    content: '•';
    position: absolute;
    left: 0;
  }
}
</style>
