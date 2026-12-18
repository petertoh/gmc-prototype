<template>
  <div class="project-content">
    <ViewBody>
      <slot name="description" />
    </ViewBody>

    <section class="project-content__media-section">
      <ViewTitle>
        <slot name="media-heading" />
      </ViewTitle>

      <div v-if="$slots.media" class="project-content__media">
        <slot name="media" />
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup></script>

<style scoped>
.project-content__media-section {
  margin-top: var(--spacing-view-item);
}
.project-content__media {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-view-item);
  padding-bottom: var(--spacing-view-item);
}
</style>
