<template>
  <NuxtLink
    v-if="link && link.to !== $route.fullPath"
    :to="link.to"
    class="node"
    :class="nodeClasses"
  >
    <span v-if="formattedNodeType && !hideTag" class="node__tag"
      >{{ formattedNodeType }}:
    </span>
    <slot />
  </NuxtLink>
  <span v-else class="node" :class="nodeClasses">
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
  isPageTitle?: boolean
}>()

const nodeClasses = computed(() => [
  `node--${props.nodeType}`,
  {
    't-label': !['category', 'project', 'work'].includes(props.nodeType),
    'node--impossible': props.isImpossibleProject,
    'node--transparent': props.transparent,
    'node--page-title': props.isPageTitle,
  },
])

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
  text-align: center;
  /* margin: 0.25em; */
  /* &:is(a):hover,
  .node-selected & {
    background-color: var(--color-link);
    color: white;
    border-color: var(--color-link);
  } */
  &:is(a):hover {
    position: relative;
    z-index: 1000;
  }
}
.node--category {
  background-color: var(--color-text);
  border-color: var(--color-text);
  color: var(--background-color);
  &:is(a) {
    background-color: var(--color-link);
    border-color: var(--color-link);
    color: white;
    &:hover {
      background-color: var(--color-text);
      border-color: var(--color-text);
      color: var(--background-color);
    }
  }
}
.node--project {
  background-color: var(--background-color);
  &:is(a) {
    border-color: var(--color-link);
    color: var(--color-link);
    &:hover {
      background-color: var(--background-color);
      border-color: var(--color-text);
      color: var(--color-text);
    }
  }
}
.node--work {
  color: inherit;
  border-style: dashed;
  background-color: var(--background-color);
  &:is(a) {
    border-color: var(--color-link);
    color: var(--color-link);
    &:hover {
      background-color: var(--background-color);
      border-color: var(--color-text);
      color: var(--color-text);
    }
  }
}
.node--impossibleProject {
  background-color: var(--background-color-node-impossible);
  border-color: var(--background-color-node-impossible);
  color: var(--color-link);
  &:is(a):hover {
    color: var(--color-text);
  }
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
.node--page-title {
  /* border-color: currentColor; */
  &.node--impossible {
    border-color: currentColor;
  }
}
</style>
