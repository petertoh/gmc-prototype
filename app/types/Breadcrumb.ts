import type { RouteLocationRaw } from 'vue-router'

export interface Breadcrumb {
  link: RouteLocationRaw
  label: string
}
