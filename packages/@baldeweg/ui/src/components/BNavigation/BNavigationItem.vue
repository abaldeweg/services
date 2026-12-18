<script setup lang="ts">
import { computed } from "vue"
import { useRouter, useRoute } from "vue-router"
import type { RouteLocationRaw } from "vue-router"
import BMaterialIcon from "../BMaterialIcon/BMaterialIcon.vue"

interface Props {
  border?: "none" | "primary" | "neutral"
  background?: "none" | "primary" | "neutral"
  direction?: "horizontal" | "vertical"
  route?: string | RouteLocationRaw
  icon?: string
  badge?: string
}

const props = withDefaults(defineProps<Props>(), {
  border: "none",
  background: "none",
  direction: "horizontal",
})

const router = useRouter()
const currentRoute = useRoute()

const href = computed<string | undefined>(() => {
  if (typeof props.route === "string") return props.route
  if (typeof props.route === "object") return router?.resolve(props.route)?.href
  return undefined
})

const isActive = computed<boolean>(() => {
  if (typeof props.route !== "object" || props.route === null) return false
  return currentRoute?.path === router?.resolve(props.route)?.path
})

const borderClasses = computed(() => {
  return {
    primary: "border border-primary-container",
    neutral: "border border-outline-low",
    none: "",
  }[props.border]
})

const backgroundClasses = computed(() => {
  return {
    primary: "bg-primary-container",
    neutral: "bg-surface-container",
    none: "",
  }[props.background]
})

/**
 * Handles navigation when the item is clicked.
 */
const handleNavigation = (event: Event): void => {
  if (typeof props.route !== "object" || props.route === null) return
  event.preventDefault()
  router.push(props.route)
}
</script>

<template>
  <li
    class="navigation_item m-none rounded-m text-on-surface hover:bg-surface-container block transition duration-300 ease-in-out"
    :class="[
      borderClasses,
      backgroundClasses,
      isActive && 'bg-surface-container',
      background === 'neutral' && isActive && 'bg-primary-container',
      background === 'neutral' && 'hover:bg-primary-container',
    ]"
  >
    <a
      :href="href"
      @click="handleNavigation"
      class="navigation_link gap-xl py-m px-xl text-on-surface flex flex-row no-underline"
      :class="[direction === 'vertical' && 'flex-col items-center']"
      rel="noopener noreferrer"
    >
      <span
        class="navigation_icon leading-m flex w-[18px] items-center"
        v-if="icon"
      >
        <BMaterialIcon :size="18">{{ icon }}</BMaterialIcon>
      </span>

      <span
        class="navigation_title grow"
        :class="[direction === 'vertical' && 'grow-0']"
      >
        <slot />
      </span>

      <span class="navigation_badge text-on-surface" v-if="badge">
        {{ badge }}
      </span>
    </a>
  </li>
</template>
