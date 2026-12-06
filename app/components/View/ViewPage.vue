<template>
  <div class="page-view">
    <section class="page-view__section">
      <slot name="section-1" />
    </section>

    <section class="page-view__content">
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
}
.page-view__section:first-of-type {
  border-right: 1px solid;
}
</style>
