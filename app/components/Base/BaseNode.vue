<template>
  <NuxtLink
    v-if="link"
    :to="link.to"
    class="node"
    :class="[
      `node--${nodeType}`,
      {
        't-label': !['category', 'project', 'work'].includes(nodeType),
      },
    ]"
  >
    <slot />
  </NuxtLink>
  <span
    v-else
    class="node"
    :class="[
      `node--${nodeType}`,
      {
        't-label': !['category', 'project', 'work'].includes(nodeType),
      },
    ]"
  >
    <slot />
  </span>
</template>

<script setup lang="ts">
const props = defineProps<{
  link?: any
  nodeType: string
  isImpossibleProject?: boolean
}>()
</script>

<style scoped>
.node {
  display: inline-block;
  color: black;
  padding: 0 0.25em;
  border: 1px solid;
  margin: 0.25em;
  &:hover,
  .node-selected & {
    background-color: var(--color-link);
    color: white;
    border-color: var(--color-link);
  }
}
.node--category {
  background-color: black;
  border-color: black;
  color: white;
}
.node--project {
  /* background-color: #ffe7e7; */
}
.node--work {
  /* background-color: rgb(247, 247, 255); */
  border-style: dashed;
}
.node--thirdPartyWork,
.node--event,
.node--publication {
  /* background-color: #ffe7e7; */
  /* border-color: #ffe7e7; */
  border-style: dotted;
  border-color: var(--color-text-muted);
}
.node--year,
.node--eventType {
  background-color: #e8e8e8;
  border-color: #e8e8e8;
  /* border-radius: 0.5em; */
}

.node--workForm {
  background-color: #ececec;
  border-color: #ececec;
  /* border-radius: 0.5em; */
}
.node--artist {
  background-color: #ffffff;
  border-color: #ffffff;
}
.node--impossible {
  background-color: #ffcccc;
  border-color: #ffcccc;
}
</style>
