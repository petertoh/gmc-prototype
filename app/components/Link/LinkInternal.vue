<template>
  <NuxtLink v-if="href" :to="href">
    <slot />
  </NuxtLink>
  <span v-else><slot /></span>
</template>

<script lang="ts" setup>
const props = defineProps<{
  value: InternalLinkMarkDef
}>()

const href = computed(() => getInternalLinkUrl(props.value?.to))
</script>

<style scoped>
a:hover {
  color: var(--color-link);
  text-decoration: underline;
}
</style>
