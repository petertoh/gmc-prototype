<template>
  <canvas
    ref="canvas"
    class="projects-constellation-mini"
    :style="{ aspectRatio: categoryWeb.aspectRatio }"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
// Tiny, non-interactive copy of the category web drawn by ProjectsConstellation,
// using the node positions it publishes, so both have the same shape.
// Width is set by whatever wraps it.
const categoryWeb = useCategoryWeb()
const canvas = ref<HTMLCanvasElement | null>(null)

useWebCanvas(canvas, () => categoryWeb.value.points)
</script>

<style scoped>
.projects-constellation-mini {
  display: block;
  width: 100%;
  height: auto;
}
</style>
