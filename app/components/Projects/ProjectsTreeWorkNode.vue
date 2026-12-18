<template>
  <BaseNode
    :link="{ to: url }"
    :node-type="work._type"
    :is-impossible-project="
      'isImpossibleProject' in work && !!work.isImpossibleProject
    "
    :tag="tag"
    >{{ work.title }}</BaseNode
  >
</template>

<script setup lang="ts">
const props = defineProps<{
  work:
    | ProjectsNetworkQueryResult['works'][number]
    | ProjectsNetworkQueryResult['projects'][number]
    | ProjectsNetworkQueryResult['events'][number]
    | ProjectsNetworkQueryResult['publications'][number]
    | ProjectsNetworkQueryResult['thirdPartyWorks'][number]
}>()

const { tag, url } = useUseRelatedNodes({ work: props.work })
</script>
