<template>
  <div class="blocks">
    <SanityContent v-if="blocks" :value="blocks" :components="components" />
    <slot v-else />
  </div>
</template>

<script setup lang="ts">
import { h } from 'vue'
import LinkRevealHref from '~/components/Link/LinkRevealHref.vue'

const props = defineProps<{
  blocks?: any
}>()

const components = {
  marks: {
    link: (props, { slots }) =>
      h(LinkRevealHref, { href: props.value.href }, () => slots.default?.()),
  },
}
</script>

<style>
.blocks {
  p {
    &:first-child {
      margin-top: 0;
    }
    &:last-child {
      margin-bottom: 0;
    }
    .figure__caption & {
      margin: 0;
    }
  }
  blockquote {
    margin: 1rem var(--width-gutter);
  }
}
</style>
