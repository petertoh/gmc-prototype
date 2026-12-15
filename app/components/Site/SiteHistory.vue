<script setup lang="ts">
const { siteTree } = useTree()
const { breadcrumbs } = useBreadcrumbs()
const breadcrumbsReversed = computed(() => [...breadcrumbs.value].reverse())
</script>

<template>
  <table v-if="siteTree?.length" class="site-history">
    <thead>
      <tr>
        <th v-for="(breadcrumb, i) in breadcrumbsReversed" :key="i">
          <span class="site-history__column-title">{{ i }}</span>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Page:</td>
        <td v-for="(breadcrumb, i) in breadcrumbsReversed" :key="i">
          <BaseNode
            v-if="
              typeof breadcrumb.link === 'string'
                ? breadcrumb.link === `/`
                : breadcrumb.link.path === `/`
            "
            :link="`/`"
            :hide-tag="true"
            node-type="page"
            >Explore</BaseNode
          >
        </td>
      </tr>

      <template
        v-for="navItem in siteTree"
        :key="navItem.base._key || navItem.base._id"
      >
        <tr>
          <td><span class="site-history__row-title">Page:</span></td>
          <td v-for="(breadcrumb, i) in breadcrumbsReversed" :key="i">
            <BaseNode
              v-if="
                typeof breadcrumb.link === 'string'
                  ? breadcrumb.link === `/${navItem.base.slug}`
                  : breadcrumb.link.path === `/${navItem.base.slug}`
              "
              :link="`/${navItem.base.slug}`"
              :hide-tag="true"
              node-type="page"
              >{{ navItem.base.title }}</BaseNode
            >
          </td>
        </tr>

        <template v-if="navItem.tree?.length">
          <template v-for="category in navItem.tree" :key="category.base._id">
            <tr>
              <td>
                <span class="site-history__row-title">Category:</span>
              </td>
              <td v-for="(breadcrumb, i) in breadcrumbsReversed" :key="i">
                <BaseNode
                  v-if="
                    typeof breadcrumb.link === 'string'
                      ? breadcrumb.link === `/works/${category.base.slug}`
                      : breadcrumb.link.path === `/works/${category.base.slug}`
                  "
                  :link="{ to: `/works/${category.base.slug}` }"
                  :hide-tag="true"
                  :node-type="category.base._type"
                  >{{ category.base.name }}</BaseNode
                >
              </td>
            </tr>

            <template v-if="category.projects?.length">
              <template
                v-for="project in category.projects"
                :key="project.base._id"
              >
                <tr
                  class="site-history__project"
                  :class="{
                    'site-history__project--works-visited': project.works?.some(
                      (work) =>
                        breadcrumbsReversed.some((breadcrumb) =>
                          typeof breadcrumb.link === 'string'
                            ? breadcrumb.link ===
                              `/works/${category.base.slug}/${project.base.slug}/${work.base.slug}`
                            : breadcrumb.link.path ===
                              `/works/${category.base.slug}/${project.base.slug}/${work.base.slug}`,
                        ),
                    ),
                  }"
                >
                  <td>
                    <span class="site-history__row-title"
                      >Project:<span class="site-history__project-row-title">
                        {{ project.base.title }}</span
                      ></span
                    >
                  </td>
                  <td v-for="(breadcrumb, i) in breadcrumbsReversed" :key="i">
                    <template
                      v-if="
                        typeof breadcrumb.link === 'string'
                          ? breadcrumb.link ===
                            `/works/${category.base.slug}/${project.base.slug}`
                          : breadcrumb.link.path ===
                            `/works/${category.base.slug}/${project.base.slug}`
                      "
                    >
                      <BaseNode
                        :link="{
                          to: `/works/${category.base.slug}/${project.base.slug}`,
                        }"
                        :hide-tag="true"
                        :node-type="project.base._type"
                        >{{ project.base.title }}</BaseNode
                      >
                    </template>
                  </td>
                </tr>

                <template v-if="project.works?.length">
                  <template v-for="work in project.works" :key="work.base._id">
                    <tr>
                      <td>Work:</td>
                      <td
                        v-for="(breadcrumb, i) in breadcrumbsReversed"
                        :key="i"
                      >
                        <template
                          v-if="
                            typeof breadcrumb.link === 'string'
                              ? breadcrumb.link ===
                                `/works/${category.base.slug}/${project.base.slug}/${work.base.slug}`
                              : breadcrumb.link.path ===
                                `/works/${category.base.slug}/${project.base.slug}/${work.base.slug}`
                          "
                        >
                          <BaseNode
                            :link="{
                              to: `/works/${category.base.slug}/${project.base.slug}/${work.base.slug}`,
                            }"
                            :hide-tag="true"
                            :node-type="work.base._type"
                            >{{ work.base.title }}</BaseNode
                          >
                        </template>
                      </td>
                    </tr>

                    <template v-if="work.related?.length">
                      <template
                        v-for="relatedWork in work.related"
                        :key="relatedWork._id"
                      >
                        <SiteHistoryRelatedRow
                          :work="relatedWork"
                          :breadcrumbs="breadcrumbsReversed"
                        />
                      </template>
                    </template>
                  </template>
                </template>
                <template v-if="project.related?.length">
                  <template
                    v-for="relatedWork in project.related"
                    :key="relatedWork._id"
                  >
                    <SiteHistoryRelatedRow
                      :work="relatedWork"
                      :breadcrumbs="breadcrumbsReversed"
                    />
                  </template>
                </template>
              </template>
            </template>
          </template>
        </template>
      </template>
    </tbody>
  </table>
</template>

<style>
.site-history {
  border-collapse: collapse;
  white-space: nowrap;
}
.site-history th {
  text-align: left;
  display: none;
}
.site-history tbody tr {
  &:not(:has(a.node)):not(:has(.site-history__project--works-visited)) {
    display: none;
  }
}
.site-history td:first-child {
  opacity: 0.4;
  position: sticky;
  left: 0;
  z-index: 10;
}

.site-history__row-title {
  display: inline-block;
  padding-right: 1rem;
}
.site-history__project-row-title {
  display: none;

  .site-history
    tr:not(:has(a.node)):not(:has(.site-history__project--works-visited))
    & {
    display: block;
  }
}
</style>
