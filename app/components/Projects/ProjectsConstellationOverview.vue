<template>
  <canvas
    ref="canvas"
    class="projects-constellation-overview"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
// Tiny, non-interactive picture of the whole graph (every node, as a square),
// as laid out by ProjectsConstellation. Width is set by whatever wraps it.
const overview = useOverviewGraph()
const canvas = ref<HTMLCanvasElement | null>(null)

useWebCanvas(canvas, () => overview.value.points, undefined, {
  lines: false,
  square: true,
  dotRadius: 1,
})
</script>

<style scoped>
.projects-constellation-overview {
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
}
</style>
