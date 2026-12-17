<template>
  <div class="contact">
    <ViewTitle>Contact Us</ViewTitle>
    <BasePlaceholder> Contact form goes here. </BasePlaceholder>
  </div>
</template>

<script lang="ts" setup></script>

<style scoped>
.contact {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-view-item);
  max-width: 600px;
  padding-top: var(--spacing-view-item);
}
</style>
