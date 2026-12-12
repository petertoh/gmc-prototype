<template>
  <div
    :class="[
      'image',
      `image--${objectFit || 'fluid'}`,
      `image--${objectPosition || 'center'}`,
    ]"
    :style="{
      '--image-aspect-ratio':
        imgAttrs.width && imgAttrs.height
          ? `${imgAttrs.width} / ${imgAttrs.height}`
          : undefined,
    }"
  >
    <img
      v-if="lqip"
      :src="lqip"
      aria-hidden="true"
      alt=""
      class="image__placeholder"
    />
    <img
      v-if="imgAttrs?.loading !== 'never'"
      v-bind="imgAttrs"
      :src="src"
      :class="['image__highres', { 'image__highres--loaded': isLoaded }]"
    />
  </div>
</template>

<script lang="ts" setup>
const props = defineProps({
  lqip: {
    type: String,
    default: undefined,
  },
  src: {
    type: String,
    required: true,
  },
  imgAttrs: {
    type: Object,
    default: () => ({}),
  },
  objectFit: {
    type: String as () => 'cover' | 'contain' | 'fluid',
    default: 'fluid',
  },
  objectPosition: {
    type: String as () =>
      'center-top' | 'center' | 'top' | 'bottom' | 'left' | 'right',
    default: 'center',
  },
  isLoaded: {
    type: Boolean,
    default: false,
  },
})
</script>

<style scoped>
.image {
  position: relative;
  overflow: hidden;
  display: flex;
  width: 100%;
  height: auto;
  aspect-ratio: var(--image-aspect-ratio);

  &.image--cover,
  &.image--contain {
    aspect-ratio: unset;
    height: 100%;
  }
}
.image__placeholder {
  position: absolute;
  filter: blur(20px);
  height: 100%;
  width: 100%;
  object-fit: cover;
  transform: scale(1.1);

  .image--contain & {
    object-fit: contain;
  }

  .image--center-top & {
    object-position: center top;
  }
}
.image__highres {
  position: relative;
  height: 100%;
  width: 100%;
  object-fit: cover;
  transition: opacity 0.5s ease-out;
  opacity: 0;

  .image--contain & {
    object-fit: contain;
  }

  .image--center-top & {
    object-position: center top;
  }
}
.image__highres--loaded {
  opacity: 1;
}
</style>
