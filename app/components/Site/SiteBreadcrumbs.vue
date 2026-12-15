<template>
  <div class="site-breadcrumbs" :class="{ 'site-breadcrumbs--open': isOpen }">
    <div class="site-breadcrumbs__toolbar">
      <nav class="site-breadcrumbs__nav">
        <ClientOnly>
          <template v-for="(breadcrumb, i) in breadcrumbs" :key="i">
            <template
              v-if="
                !(
                  i === breadcrumbs.length - 1 &&
                  (typeof breadcrumb.link === 'string'
                    ? breadcrumb.link === '/'
                    : 'path' in breadcrumb.link && breadcrumb.link.path === '/')
                )
              "
            >
              <NuxtLink
                v-if="breadcrumb.label"
                :to="breadcrumb.link"
                class="site-breadcrumbs__breadcrumb t-breadcrumb"
                >{{ breadcrumb.label }}</NuxtLink
              >
              <span class="site-breadcrumbs__separator">•</span>
            </template>
          </template>
        </ClientOnly>

        <!-- permanent breadcrumb to explore because it is not in the main menu -->
        <NuxtLink
          :to="{ path: '/' }"
          class="site-breadcrumbs__breadcrumb t-breadcrumb"
          >Explore</NuxtLink
        >
      </nav>

      <template v-if="breadcrumbs?.length > 1">
        <h2 class="site-breadcrumbs__dropdown-title">Path History</h2>

        <button class="site-breadcrumbs__toggle" @click="isOpen = !isOpen">
          <span v-if="!isOpen" class="visually-hidden">Path History</span>
          <span v-else class="visually-hidden">Close history</span>
          <span aria-hidden="true" class="site-breadcrumbs__toggle-icon" />
        </button>
      </template>
    </div>

    <ClientOnly>
      <div ref="dropdown" class="site-breadcrumbs__dropdown" v-show="isOpen">
        <SiteHistory />
      </div>
    </ClientOnly>
  </div>
</template>

<script lang="ts" setup>
const { breadcrumbs, addBreadcrumb, getBreadcrumbLinkAndLabel } =
  useBreadcrumbs()

/**
 * Watch path changes to update breadcrumbs.
 * Do not watch useRoute().fullPath, any function that uses query parameters
 * should be handled separately to avoid triggering unnecessary updates, e.g. explore paths and images.
 */
watch(
  () => useRoute().path,
  () => {
    const newRouteObj = useRoute()

    const { link, label } = getBreadcrumbLinkAndLabel(newRouteObj)

    // Handle failed attempts to get a valid breadcrumb,
    // avoiding adding 'Explore' breadcrumb when it would be the first one,
    // since there is already a hardcoded instance.
    if (!label) return

    // Update breadcrumbs based on the new query
    addBreadcrumb({
      link,
      label,
    })
  },
  { immediate: true },
)

const isOpen = ref(false)

// Drag to scroll the history dropdown with a mouse
const dropdown = ref<HTMLElement | null>(null)
const { scrollTo } = useDragScroll(dropdown)

// The newest breadcrumb is the first column, so scroll back to the start when
// one is added, then close the dropdown unless the user took over the scrolling
watch(
  () => breadcrumbs.value.length,
  async () => {
    if (await scrollTo({ left: 0 })) isOpen.value = false
  },
)
</script>

<style scoped>
.site-breadcrumbs {
  display: flex;
  flex-direction: column;
  position: relative;
  background-color: var(--background-color-muted);
  max-height: 100dvh;

  &:has(.site-breadcrumbs__toggle:hover),
  &.site-breadcrumbs--open {
    color: var(--background-color);
    background-color: var(--color-link);
  }
}

.site-breadcrumbs__toolbar {
  position: relative;
  display: flex;
}

.site-breadcrumbs__nav {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5em;
  overflow-x: auto;
  flex: 1;
  padding: var(--width-gutter-small) var(--width-gutter);

  /* hide scrollbar */
  scrollbar-width: none; /* For Firefox */
  &::-webkit-scrollbar {
    display: none; /* For Chrome, Safari, and Opera */
  }

  &:after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: 10em;
    background: linear-gradient(
      to right,
      transparent,
      var(--background-color-muted)
    );
    pointer-events: none;
    z-index: 1;
  }

  > *:empty {
    display: none;
  }

  .site-breadcrumbs:has(.site-breadcrumbs__toggle:hover) &,
  .site-breadcrumbs--open & {
    visibility: hidden;
  }

  .site-breadcrumbs--open & {
    visibility: hidden;
  }
}

.site-breadcrumbs__breadcrumb {
  white-space: nowrap;
  color: var(--color-text-muted);
  &:first-of-type {
    color: var(--color-text);
  }
  &:hover {
    color: var(--color-link);
  }
}

.site-breadcrumbs__separator {
  color: var(--color-text-muted);
}

.site-breadcrumbs__toggle {
  position: relative;
  flex: 0 0 auto;
  min-height: 100%;
  display: flex;
  align-items: center;
  padding: var(--width-gutter-small) 1rem;
  border: none;
  border-radius: 0;
  background-color: transparent;
  cursor: pointer;
  color: inherit;
  &:focus {
    outline: none;
  }
}
.site-breadcrumbs__toggle-icon {
  position: relative;
  display: inline-block;
  width: 18px;
  height: 4px;
  border-left: 4px solid currentColor;
  border-right: 4px solid currentColor;
  &:after {
    content: '';
    display: block;
    width: 4px;
    height: 4px;
    background-color: currentColor;
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
  }

  .site-breadcrumbs--open & {
    background-color: currentColor;
  }
}

.site-breadcrumbs__dropdown {
  max-width: 100%;
  padding: var(--width-gutter) 80vw var(--width-gutter) var(--width-gutter);
  overflow: auto;
  cursor: grab;

  &[data-drag-scrolling] {
    cursor: grabbing;
    user-select: none;
  }
}
/* links and buttons are not draggable, so keep their normal cursor */
.site-breadcrumbs__dropdown :deep(a),
.site-breadcrumbs__dropdown :deep(button) {
  cursor: pointer;
}
.site-breadcrumbs__dropdown-title {
  position: absolute;
  top: 0;
  left: 0;
  padding: var(--width-gutter-small) var(--width-gutter);
  margin: 0;
  display: none;

  .site-breadcrumbs:has(.site-breadcrumbs__toggle:hover) &,
  .site-breadcrumbs--open & {
    display: block;
  }
}
</style>
