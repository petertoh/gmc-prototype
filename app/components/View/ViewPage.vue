<template>
  <div class="page-view">
    <section class="page-view__section">
      <slot name="section-1" />
    </section>

    <section class="page-view__section">
      <slot name="section-2" />
    </section>
  </div>
</template>

<script lang="ts" setup></script>

<style scoped>
.page-view {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 2fr;
  /* min-height: 100vh; */
  transition: grid-template-columns var(--transition-duration-page) ease;

  &:has(.page-view__section:first-of-type:empty) {
    grid-template-columns: 0fr 1fr;
  }
  &:has(.page-view__section:last-of-type:empty) {
    grid-template-columns: 1fr 0fr;
  }
}
.page-view__section {
  /* max-width: 1000px; */
  /* padding-top: var(--spacing-view-item); */
}
.page-view__section:first-of-type {
  border-right: 1px solid;
  &:empty {
    border-right: none;
  }
}
</style>
