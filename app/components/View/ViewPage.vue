<template>
  <div class="page-view">
    <div class="page-view__content">
      <slot />
    </div>
    <div class="page-view__extras">
      <slot name="extras" />
    </div>
  </div>
</template>

<script lang="ts" setup></script>

<style scoped>
.page-view {
  flex: 1;
  display: grid;
  grid-template-columns: 2fr 1fr;
}
.page-view__extras {
  border-left: 1px solid;
}
</style>
