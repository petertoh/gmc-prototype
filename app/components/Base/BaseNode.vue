<template>
  <NuxtLink
    v-if="link"
    :to="link.to"
    class="node"
    :class="[
      `node--${nodeType}`,
      {
        't-label': !['category', 'project', 'work'].includes(nodeType),
        'node--impossible': isImpossibleProject,
        'node--transparent': transparent,
      },
    ]"
  >
    <span v-if="formattedNodeType && !hideTag" class="node__tag"
      >{{ formattedNodeType }}:
    </span>
    <slot />
  </NuxtLink>
  <span
    v-else
    class="node"
    :class="[
      `node--${nodeType}`,
      {
        't-label': !['category', 'project', 'work'].includes(nodeType),
        'node--impossible': isImpossibleProject,
        'node--transparent': transparent,
      },
    ]"
  >
    <span v-if="formattedNodeType && !hideTag" class="node__tag"
      >{{ formattedNodeType }}:
    </span>
    <slot />
  </span>
</template>

<script setup lang="ts">
const props = defineProps<{
  link?: any
  nodeType: string
  isImpossibleProject?: boolean
  tag?: string
  hideTag?: boolean
  transparent?: boolean
}>()

const formattedNodeType = computed(() => {
  if (props.nodeType === 'year') return ''
  const nodeType = props.tag || props.nodeType
  return nodeType.charAt(0).toUpperCase() + nodeType.slice(1)
})
</script>

<style scoped>
.node {
  display: inline-block;
  color: black;
  padding: 0 0.25em;
  /* max-width: 25em; */
  /* text-wrap: balance; */
  border: 1px solid;
  /* margin: 0.25em; */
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
  background-color: var(--background-color);
}
.node--work {
  color: inherit;
  border-style: dashed;
}
.node--thirdPartyWork,
.node--event,
.node--publication {
  border-color: var(--background-color-muted);
  background-color: var(--background-color-muted);
  &.node--impossible {
    background-color: var(--background-color-impossible);
    border-color: var(--background-color-impossible);
  }
}
.node--year,
.node--eventType {
  background-color: var(--background-color-muted);
  border-color: var(--background-color-muted);
  border-radius: 1em;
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
.node--page {
  color: inherit;
}
.node--transparent {
  background-color: transparent;
  border-color: transparent;
  color: inherit;
  &.node--impossible {
    background-color: transparent;
    border-color: transparent;
    color: inherit;
  }
}
</style>
