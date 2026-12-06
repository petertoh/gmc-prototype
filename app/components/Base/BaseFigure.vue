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
    <figcaption v-if="image?.caption" class="figure__caption t-caption">
      <BaseBlocks :blocks="image?.caption" />
    </figcaption>
  </figure>
</template>

<script setup lang="ts">
const props = defineProps<{
  image?: MediaFields | null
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

.figure__caption {
  opacity: 0.6;
  margin-top: 0.5em;
}
</style>
