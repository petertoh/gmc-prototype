<template>
  <NuxtLink
    ref="link"
    :to="to"
    class="media-target"
    :class="{ 'media-target--zoom': typeof to !== 'string' && to.query?.zoom }"
    :aria-label="ariaLabel"
    :style="
      metadata?.palette
        ? {
            '--background-color':
              metadata?.palette?.lightMuted?.background ||
              'var(--background-color)',
            '--color-text':
              metadata?.palette?.lightMuted?.foreground || 'var(--color-text)',
          }
        : {}
    "
    @mousemove="handleMouseMove"
  >
    <span ref="label" aria-hidden="true" class="media-target__label">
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
  metadata?: ImageMetadataFields | null
}>()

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
  position: absolute;
  bottom: 0;
  left: 0;
  background-color: var(--background-color);
  display: none;
  min-height: calc(1em * var(--line-height-main));
  .media-target:hover & {
    display: block;
  }
}
.media-target__label-text {
  display: inline-block;
  padding: 0 0.25em;
  color: var(--color-text);
  .media-target--zoom & {
    display: none;
  }
}
</style>
