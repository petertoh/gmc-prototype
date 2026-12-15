<template>
  <article class="work-card">
    <ViewBody>
      <BaseFigure v-if="work.media?.[0]?.asset" :image="work.media[0]">
        <template #interaction>
          <LinkRevealMediaTarget
            :to="`/works/${$route.params.categorySlug || 'all'}/${$route.params.projectSlug}/${work.slug}`"
            :ariaLabel="`${work.title} details`"
            :palette="work.media?.[0]?.asset?.metadata?.palette || undefined"
            >{{ work.title }}
          </LinkRevealMediaTarget>
        </template>
      </BaseFigure>
    </ViewBody>

    <h3 class="work-card__title t-card-title">
      <span class="work-card__tag" aria-hidden="true">Work: </span>
      <span>{{ work.title }}: </span>
      {{ work.workForm?.map((form) => form.name).join(', ') }},
      <BaseDate :date="work?.dates || undefined" />
    </h3>

    <NuxtLink
      :to="`/works/${$route.params.categorySlug || 'all'}/${$route.params.projectSlug}/${work.slug}`"
      class="work-card__link"
    >
      <span class="visually-hidden">{{ work.title }} details</span>
    </NuxtLink>
  </article>
</template>

<script setup lang="ts">
const props = defineProps<{
  work: NonNullable<NonNullable<ProjectQueryResult>['works']>[number]
}>()
</script>

<style scoped>
.work-card {
  position: relative;
  display: flex;
  flex-direction: column;
}

.work-card__title {
  margin: 0;
  padding-left: var(--width-gutter);
  position: relative;
  &:before {
    content: '•';
    position: absolute;
    left: calc(var(--width-gutter) / 2);
  }
  .work-card__title:hover &,
  .work-card:has(a:hover) & {
    text-decoration: underline;
    color: var(--color-link);
  }
}

.work-card__tag {
  display: none;
  .work-card__title:hover &,
  .work-card:has(a:hover) & {
    display: inline;
    opacity: 0.4;
  }
}

.work-card__link {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
</style>
