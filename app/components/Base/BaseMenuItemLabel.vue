<template>
  <span class="menu-item-label">
    <slot />
  </span>
</template>

<script lang="ts" setup></script>

<style scoped>
.menu-item-label {
  display: inline-block;
  line-height: 1;
  padding: 0.375em 0;
  @supports (text-box: trim-both cap alphabetic) {
    padding: 0.55em 0;
    text-box: trim-both cap alphabetic;
  }
}
</style>
