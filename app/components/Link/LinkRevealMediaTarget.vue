<template>
  <NuxtLink
    ref="link"
    :to="to"
    class="media-target"
    :class="{ 'media-target--zoom': typeof to !== 'string' && to.query?.zoom }"
    :aria-label="ariaLabel"
    :style="
      palette
        ? {
            '--background-color':
              palette?.lightMuted?.background || 'var(--background-color)',
            '--color-text':
              palette?.lightMuted?.foreground || 'var(--color-text)',
          }
        : {}
    "
    @mousemove="handleMouseMove"
  >
    <span ref="label" aria-hidden="true" class="media-target__label">
      <span class="media-target__palette">
        <span
          class="media-target__palette-swatch"
          :style="{
            backgroundColor:
              palette?.vibrant?.background || 'var(--background-color)',
          }"
        ></span>
        <span
          class="media-target__palette-swatch"
          :style="{
            backgroundColor:
              palette?.lightVibrant?.background || 'var(--background-color)',
          }"
        ></span>
        <span
          class="media-target__palette-swatch"
          :style="{
            backgroundColor:
              palette?.darkVibrant?.background || 'var(--background-color)',
          }"
        ></span>
        <span
          class="media-target__palette-swatch"
          :style="{
            backgroundColor:
              palette?.muted?.background || 'var(--background-color)',
          }"
        ></span>
        <span
          class="media-target__palette-swatch"
          :style="{
            backgroundColor:
              palette?.darkMuted?.background || 'var(--background-color)',
          }"
        ></span>
        <span
          class="media-target__palette-swatch"
          :style="{
            backgroundColor:
              palette?.dominant?.background || 'var(--background-color)',
          }"
        ></span>
      </span>
      <span class="media-target__label-text">
        <slot />
      </span>
    </span>
  </NuxtLink>
</template>

<script lang="ts" setup>
import type { RouteLocationRaw } from 'vue-router'

const props = defineProps<{
  to: RouteLocationRaw
  ariaLabel: string
  palette?: SanityImagePalette
}>()

const link = ref<HTMLElement | null>(null)
const label = ref<HTMLElement | null>(null)

const handleMouseMove = (event: MouseEvent) => {
  if (!label.value) return
  const rect = (event.currentTarget as HTMLElement)?.getBoundingClientRect()
  if (!rect) return
  const x = event.clientX - rect.left
  const y = event.clientY - rect.bottom
  label.value.style.transform = `translate(${x}px, ${y}px)`
}
</script>

<style scoped>
.media-target {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;

  &.media-target--zoom {
    cursor: zoom-in;
  }
}
.media-target__label {
  display: inline-flex;
  position: absolute;
  bottom: 0;
  left: 0;
  background-color: var(--background-color);
  display: none;
  min-height: 1em;
  .media-target:hover & {
    display: inline-flex;
  }
}
.media-target__palette {
  display: flex;
  flex-wrap: wrap;
  width: 1em;
}
.media-target__palette-swatch {
  display: block;
  width: 100%;
  flex: 1 1 50%;
}
.media-target__label-text {
  padding: 0 0.25em;
}
</style>
