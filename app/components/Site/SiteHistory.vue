<script setup lang="ts">
const { siteTree } = useTree()
const { breadcrumbs } = useBreadcrumbs()
</script>

<template>
  <table v-if="siteTree?.length" class="site-history">
    <thead>
      <tr>
        <th v-for="(_, i) in breadcrumbs" :key="i">
          <span class="site-history__column-title">{{ i }}</span>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr class="site-history__row site-history__row--level-0">
        <td>Page:</td>
        <td v-for="(breadcrumb, i) in breadcrumbs" :key="i">
          <BaseNode
            v-if="
              typeof breadcrumb.link === 'string'
                ? breadcrumb.link === `/`
                : 'path' in breadcrumb.link && breadcrumb.link.path === `/`
            "
            :link="{ to: `/` }"
            :hide-tag="true"
            node-type="page"
            :transparent="true"
            >Explore</BaseNode
          >
        </td>
      </tr>

      <template
        v-for="navItem in siteTree"
        :key="navItem.base._key || navItem.base._id"
      >
        <tr class="site-history__row site-history__row--level-0">
          <td><span class="site-history__row-title">Page:</span></td>
          <td v-for="(breadcrumb, i) in breadcrumbs" :key="i">
            <BaseNode
              v-if="
                typeof breadcrumb.link === 'string'
                  ? breadcrumb.link === `/${navItem.base.slug}`
                  : 'path' in breadcrumb.link &&
                    breadcrumb.link.path === `/${navItem.base.slug}`
              "
              :link="{ to: `/${navItem.base.slug}` }"
              :hide-tag="true"
              node-type="page"
              :transparent="true"
              >{{ navItem.base.title }}</BaseNode
            >
          </td>
        </tr>

        <template v-if="navItem.tree?.length">
          <template v-for="category in navItem.tree" :key="category.base._id">
            <tr class="site-history__row site-history__row--level-1">
              <td>
                <span class="site-history__row-title">Category:</span>
              </td>
              <td v-for="(breadcrumb, i) in breadcrumbs" :key="i">
                <BaseNode
                  v-if="
                    typeof breadcrumb.link === 'string'
                      ? breadcrumb.link === `/works/${category.base.slug}`
                      : 'path' in breadcrumb.link &&
                        breadcrumb.link.path === `/works/${category.base.slug}`
                  "
                  :link="{ to: `/works/${category.base.slug}` }"
                  :hide-tag="true"
                  :node-type="category.base._type"
                  :transparent="true"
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
                  class="site-history__row site-history__row--level-2"
                  :class="{
                    'site-history__row--children-visited': project.works?.some(
                      (work) =>
                        breadcrumbs.some((breadcrumb) =>
                          typeof breadcrumb.link === 'string'
                            ? breadcrumb.link ===
                              `/works/${category.base.slug}/${project.base.slug}/${work.base.slug}`
                            : 'path' in breadcrumb.link &&
                              breadcrumb.link.path ===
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
                  <td v-for="(breadcrumb, i) in breadcrumbs" :key="i">
                    <template
                      v-if="
                        typeof breadcrumb.link === 'string'
                          ? breadcrumb.link ===
                            `/works/${category.base.slug}/${project.base.slug}`
                          : 'path' in breadcrumb.link &&
                            breadcrumb.link.path ===
                              `/works/${category.base.slug}/${project.base.slug}`
                      "
                    >
                      <BaseNode
                        :link="{
                          to: `/works/${category.base.slug}/${project.base.slug}`,
                        }"
                        :hide-tag="true"
                        :node-type="project.base._type"
                        :transparent="true"
                        >{{ project.base.title }}</BaseNode
                      >
                    </template>
                  </td>
                </tr>

                <template v-if="project.works?.length">
                  <template v-for="work in project.works" :key="work.base._id">
                    <tr class="site-history__row site-history__row--level-3">
                      <td>Work:</td>
                      <td v-for="(breadcrumb, i) in breadcrumbs" :key="i">
                        <template
                          v-if="
                            typeof breadcrumb.link === 'string'
                              ? breadcrumb.link ===
                                `/works/${category.base.slug}/${project.base.slug}/${work.base.slug}`
                              : 'path' in breadcrumb.link &&
                                breadcrumb.link.path ===
                                  `/works/${category.base.slug}/${project.base.slug}/${work.base.slug}`
                          "
                        >
                          <BaseNode
                            :link="{
                              to: `/works/${category.base.slug}/${project.base.slug}/${work.base.slug}`,
                            }"
                            :hide-tag="true"
                            :node-type="work.base._type"
                            :transparent="true"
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
                          :breadcrumbs="breadcrumbs"
                          :row-level="4"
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
                      :breadcrumbs="breadcrumbs"
                      :row-level="3"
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
  &:not(:has(a.node)):not(.site-history__row--children-visited) {
    display: none;
  }
}

.site-history td:first-child {
  display: flex;
  padding-right: 1em;
  opacity: 0.4;
  position: sticky;
  left: 0;
  z-index: 10;

  .site-history__row--level-1 & {
    padding-left: var(--width-gutter);
  }
  .site-history__row--level-2 & {
    padding-left: calc(var(--width-gutter) * 2);
  }
  .site-history__row--level-3 & {
    padding-left: calc(var(--width-gutter) * 3);
  }
  .site-history__row--level-4 & {
    padding-left: calc(var(--width-gutter) * 4);
  }
}

.site-history__row-title {
  display: flex;
  gap: 0.5em;
  padding-right: 0.5rem;
  white-space: nowrap;
}
.site-history__project-row-title {
  display: none;

  .site-history
    tr:not(:has(a.node)):not(:has(.site-history__row--children-visited))
    & {
    display: block;
  }
}
</style>
