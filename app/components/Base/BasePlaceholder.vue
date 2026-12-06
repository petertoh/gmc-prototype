<template>
  <div class="placeholder">
    <slot />
  </div>
</template>

<script lang="ts" setup></script>

<style scoped>
.placeholder {
  /* background-color: #f0f0f0; */
  color: #a6a6a6;
  font-size: 14px;
  font-weight: 400;
  text-transform: uppercase;
  border: 1px dashed;
  padding: 1rem;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: monospace;
  width: 100%;
  height: 100%;
}
</style>
