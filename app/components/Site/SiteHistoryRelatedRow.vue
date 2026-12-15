<template>
  <tr>
    <td>
      <span class="site-history__row-title">{{ tag }}:</span>
    </td>
    <td v-for="(breadcrumb, i) in breadcrumbs" :key="i">
      <BaseNode
        v-if="
          typeof breadcrumb.link === 'string'
            ? breadcrumb.link === url
            : breadcrumb.link.path === url
        "
        :link="{ to: url }"
        :node-type="work._type"
        :is-impossible-project="
          'isImpossibleProject' in work && !!work.isImpossibleProject
        "
        :tag="tag"
        :hide-tag="true"
        >{{ work.title }}</BaseNode
      >
    </td>
  </tr>
</template>

<script setup lang="ts">
const props = defineProps<{
  work:
    | ProjectsNetworkQueryResult['works'][number]
    | ProjectsNetworkQueryResult['projects'][number]
    | ProjectsNetworkQueryResult['events'][number]
    | ProjectsNetworkQueryResult['publications'][number]
    | ProjectsNetworkQueryResult['thirdPartyWorks'][number]
  breadcrumbs: Breadcrumb[]
}>()

const { tag, url } = useUseRelatedNodes({ work: props.work })
</script>
