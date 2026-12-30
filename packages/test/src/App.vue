<script setup lang="ts">
import { RouterView, useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'
import UApp from '@nuxt/ui/runtime/components/App.vue'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import { computed } from 'vue'

useHead({
  title: 'Home',
})

const layouts: Record<string, any> = {
  default: DefaultLayout,
}

const route = useRouter().currentRoute
const layout = computed(() => layouts[(route.value.meta.layout as string) || 'default'])
</script>

<template>
  <UApp>
    <component :is="layout">
      <RouterView />
    </component>
  </UApp>
</template>
