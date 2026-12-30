<script setup lang="ts">
import { ref } from 'vue'
import UTextarea from '@nuxt/ui/runtime/components/Textarea.vue'

const text = ref('')
</script>

<template>
  <div class="p-6 max-w-xl">
    <UTextarea v-model="text" placeholder="Text eingeben..." :rows="5" class="w-full" />
  </div>
</template>
