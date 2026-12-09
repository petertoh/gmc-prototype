<template>
  <figure class="figure">
    <div
      class="figure__image-container"
      :style="{
        '--image-aspect-ratio': aspectRatio,
      }"
    >
      <MediaSanityImage
        v-if="image"
        :image="image"
        :alt="image?.alt"
        :sizes="'sm:100vw md:100vw lg:100vw xl:100vw 2xl:2000px'"
      />

      <div v-if="$slots.interaction" class="figure__interaction">
        <slot name="interaction" />
      </div>

      <!-- <div class="figure__palette">
        <template
          v-for="(color, key) of image?.asset?.metadata?.palette"
          :key="key"
        >
          <div
            v-if="typeof color === 'object' && color !== null"
            class="figure__palette-color"
            :style="{
              backgroundColor: color?.background
                ? color.background
                : 'transparent',
              '--color-population': color?.population ? color.population : 0,
            }"
          />
        </template>
      </div> -->
    </div>
    <figcaption v-if="$slots.customCaption">
      <slot name="customCaption" />
    </figcaption>
    <figcaption
      v-else-if="image?.caption && !hideCaption"
      class="figure__caption t-caption"
    >
      <BaseBlocks :blocks="image?.caption" />
    </figcaption>
  </figure>
</template>

<script setup lang="ts">
const props = defineProps<{
  image?: MediaFields | null
  hideCaption?: boolean
}>()

const aspectRatio = computed(() => {
  const width = props.image?.asset?.metadata?.dimensions?.width
  const height = props.image?.asset?.metadata?.dimensions?.height
  return width && height ? width / height : undefined
})
</script>

<style scoped>
.figure {
  display: flex;
  flex-direction: column;
  margin: 0;
  width: 100%;
  img {
    width: 100%;
    height: auto;
  }
}
.figure__image-container {
  width: 100%;
  height: auto;
  aspect-ratio: var(--image-aspect-ratio);
  position: relative;
  display: flex;
}

/* .figure__palette {
  position: absolute;
  bottom: 0;
  left: 0;
  display: none;
  padding: 0 calc(var(--width-gutter) - var(--width-gutter-small));
  .figure:hover &,
  .work-card:has(.work-card__link:hover) & {
    display: flex;
  }
}

.figure__palette-color {
  flex: 1 0 var(--width-gutter);
  height: 0.5rem;
} */

.figure__interaction {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  z-index: 1;
  > * {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }
}

.figure__caption {
  position: relative;
  opacity: 0.6;
  margin-top: 0.25em;
  padding-left: calc(var(--width-gutter) - var(--width-gutter-small));
  &:before {
    content: '•';
    position: absolute;
    left: calc(var(--width-gutter) / 2);
  }
}
</style>
