<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router"

interface Props {
  route?: RouteLocationRaw
  outlined?: boolean
  filled?: boolean
}

withDefaults(defineProps<Props>(), {
  outlined: false,
  filled: false,
})
</script>

<template>
  <article
    class="card clear-both"
    :class="{
      card_outlined: outlined,
      card_filled: filled,
    }"
  >
    <div class="card_image" v-if="$slots.image">
      <RouterLink :to="route" v-if="route">
        <slot name="image" />
      </RouterLink>
      <slot name="image" v-else />
    </div>

    <div class="card_body">
      <div class="card_title">
        <RouterLink :to="route" v-if="route">
          <slot name="title" />
        </RouterLink>
        <slot name="title" v-else />
      </div>

      <div class="card_subtitle" v-if="$slots.subtitle">
        <RouterLink :to="route" v-if="route">
          <slot name="subtitle" />
        </RouterLink>
        <slot name="subtitle" v-else />
      </div>

      <div class="card_text mt-l" v-if="$slots.text">
        <RouterLink :to="route" v-if="route">
          <slot name="text" />
        </RouterLink>
        <slot name="text" v-else />
      </div>
    </div>

    <div class="card_actions mt-xl" v-if="$slots.actions">
      <slot name="actions" />
    </div>
  </article>
</template>

<style scoped>
.card_outlined {
  border: 2px solid var(--color-outline-low);
}
.card_filled {
  background: var(--color-surface-container);
}
.card_image {
  background: var(--color-surface-container);
  width: 100%;
  line-height: 0;
}
.card_title {
  font-family: var(--font-heading);
  font-size: 1.5rem;
  font-weight: bold;
  margin: 0;
}
.card_title,
.card_title a {
  color: var(--color-on-surface);
}
.card_title:hover,
.card_title a:hover {
  color: var(--color-on-surface-low);
}
.card_subtitle,
.card_subtitle a,
.card_subtitle a:hover {
  color: var(--color-on-surface-low);
  font-size: 1.2rem;
}
.card_text,
.card_text a,
.card_text a:hover {
  color: var(--color-on-surface);
}
.card_actions {
  text-align: right;
}
</style>
