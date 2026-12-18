<template>
  <div class="blocks">
    <SanityContent v-if="blocks" :value="blocks" :components="components" />
    <slot v-else />
  </div>
</template>

<script setup lang="ts">
import { h } from 'vue'
import LinkRevealHref from '~/components/Link/LinkRevealHref.vue'
import LinkInternal from '~/components/Link/LinkInternal.vue'

const props = defineProps<{
  blocks?: any
}>()

const components = {
  marks: {
    link: (props, { slots }) =>
      h(LinkRevealHref, { href: props.value.href }, () => slots.default?.()),
    internalLink: (props, { slots }) =>
      h(LinkInternal, { value: props.value }, () => slots.default?.()),
  },
}
</script>

<style>
.blocks {
  h2,
  h3 {
    margin: 1em 0 0;
    padding-left: calc(var(--width-gutter) - var(--width-gutter-small));
  }
  p {
    &:first-child,
    h2 + &,
    h3 + & {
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
