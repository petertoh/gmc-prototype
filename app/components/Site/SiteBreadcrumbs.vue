<template>
  <div class="site-breadcrumbs">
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
              >
                <BaseMenuItemLabel>{{ breadcrumb.label }}</BaseMenuItemLabel>
              </NuxtLink>
              <span class="site-breadcrumbs__separator">▪</span>
            </template>
          </template>
        </ClientOnly>

        <!-- permanent breadcrumb to explore because it is not in the main menu -->
        <NuxtLink
          :to="{ path: '/' }"
          class="site-breadcrumbs__breadcrumb t-breadcrumb"
          ><BaseMenuItemLabel> Explore</BaseMenuItemLabel></NuxtLink
        >
      </nav>

      <template v-if="breadcrumbs?.length > 1">
        <h2 class="site-breadcrumbs__dropdown-title t-breadcrumb">
          <BaseMenuItemLabel>Path History</BaseMenuItemLabel>
        </h2>

        <button
          class="site-breadcrumbs__toggle"
          command="show-modal"
          commandfor="history"
        >
          <span class="visually-hidden">Path History</span>
          <span aria-hidden="true" class="site-breadcrumbs__toggle-icon" />
        </button>
      </template>
    </div>

    <ClientOnly>
      <dialog id="history" class="site-breadcrumbs__dropdown-dialog">
        <div class="site-breadcrumbs__dropdown-dialog-contents">
          <div class="site-breadcrumbs__toolbar">
            <template v-if="breadcrumbs?.length > 1">
              <h2 class="site-breadcrumbs__dropdown-title t-breadcrumb">
                <BaseMenuItemLabel>Path History</BaseMenuItemLabel>
              </h2>

              <button
                class="site-breadcrumbs__toggle"
                commandfor="history"
                command="close"
              >
                <span class="visually-hidden">Close history</span>
                <span
                  aria-hidden="true"
                  class="site-breadcrumbs__toggle-icon"
                />
              </button>
            </template>
          </div>
          <div ref="dropdown" class="site-breadcrumbs__dropdown">
            <SiteHistory />
          </div>
        </div>
      </dialog>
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

// Drag to scroll the history dropdown with a mouse
const dropdown = ref<HTMLElement | null>(null)
const { scrollTo } = useDragScroll(dropdown)

// The newest breadcrumb is the first column, so scroll back to the start when
// one is added, then close the dropdown unless the user took over the scrolling
watch(
  () => breadcrumbs.value.length,
  async () => {
    if (await scrollTo({ left: 0 })) {
      const dialog: HTMLDialogElement | null = document.getElementById(
        'history',
      ) as HTMLDialogElement | null
      dialog?.close()
    }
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
  &:has(.site-breadcrumbs__dropdown-dialog[open]) {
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
  padding: 0 var(--width-gutter);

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

  .site-breadcrumbs:has(.site-breadcrumbs__toggle:hover) & {
    visibility: hidden;
  }
}

.site-breadcrumbs__breadcrumb {
  white-space: nowrap;
  color: var(--color-text-muted);
  display: inline-block;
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
  color: var(--color-link);
  &:hover,
  .site-breadcrumbs__dropdown-dialog & {
    color: var(--background-color);
  }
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

  .site-breadcrumbs__dropdown-dialog[open] & {
    background-color: currentColor;
  }
}

.site-breadcrumbs__dropdown-dialog {
  position: fixed;
  top: 0;
  left: var(--width-gutter);
  max-height: 100dvh;
  width: 100%;
  max-width: calc(100% - var(--width-gutter) * 2);
  padding: 0;
  border: none;
  margin: 0;
  &::backdrop {
    background-color: rgba(255, 255, 255, 0.5);
    backdrop-filter: blur(4px);
  }
}
.site-breadcrumbs__dropdown-dialog-contents {
  color: var(--background-color);
  background-color: var(--color-link);
  display: flex;
  flex-direction: column;
  height: 100%;
}
.site-breadcrumbs__dropdown {
  width: 100%;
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
  padding: 0 var(--width-gutter);
  margin: 0;
  display: none;

  .site-breadcrumbs:has(.site-breadcrumbs__toggle:hover) & {
    display: block;
  }

  .site-breadcrumbs__dropdown-dialog & {
    position: relative;
    flex: 1;
    display: block;
  }
}
</style>
