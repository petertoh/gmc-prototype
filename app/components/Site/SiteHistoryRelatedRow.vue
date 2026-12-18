<template>
  <tr
    class="site-history__row"
    :class="[
      {
        'site-history__row--impossible':
          'isImpossibleProject' in work && !!work.isImpossibleProject,
      },
      `site-history__row--level-${rowLevel}`,
    ]"
  >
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
        :transparent="true"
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
  rowLevel: number
}>()

const { tag, url } = useUseRelatedNodes({ work: props.work })
</script>

<style>
.site-history__row--impossible {
  color: var(--background-color-impossible);
}
</style>
