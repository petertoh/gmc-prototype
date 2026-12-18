<script setup lang="ts">
// The root can render nothing (no valid asset id), so attrs can't be inherited onto it
defineOptions({ inheritAttrs: false })

const props = defineProps({
  image: {
    type: Object,
    required: true,
  },
  alt: {
    type: String,
    default: undefined,
  },
  sizes: {
    type: String,
    default: 'sm:100vw md:100vw lg:100vw xl:100vw 2xl:2000px',
  },
  loading: {
    type: String as () => 'lazy' | 'eager' | 'never' | undefined,
    default: 'lazy',
  },
  objectFit: {
    type: String as () => 'cover' | 'contain',
    default: undefined,
  },
  objectPosition: {
    type: String as () =>
      'center-top' | 'center' | 'top' | 'bottom' | 'left' | 'right',
    default: 'center',
  },
})

// Dereferenced assets (asset->) expose _id; raw references expose _ref
const assetId = computed(() => {
  const id: unknown = props.image?.asset?._ref || props.image?.asset?._id
  return typeof id === 'string' && /^image-.+-\d+x\d+-\w+$/.test(id)
    ? id
    : undefined
})
</script>

<template>
  <NuxtImg
    v-if="assetId"
    provider="sanity"
    :src="assetId"
    :width="image.asset.metadata?.dimensions?.width"
    :height="image.asset.metadata?.dimensions?.height"
    :sizes="sizes"
    :custom="true"
    v-slot="{ imgAttrs, isLoaded, src }"
  >
    <BaseImage
      v-if="src"
      :image="image"
      :src="src"
      :lqip="image.asset.metadata?.lqip"
      :img-attrs="{ ...imgAttrs, alt: alt ?? image.alt ?? '', loading }"
      :object-fit="objectFit"
      :object-position="objectPosition"
      :is-loaded="isLoaded"
    />
  </NuxtImg>
</template>
