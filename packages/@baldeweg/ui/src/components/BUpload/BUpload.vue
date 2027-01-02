<script setup lang="ts">
import { ref } from "vue"

interface Props {
  modelValue: boolean
  id: string
  text?: string
  accept?: string
}

defineProps<Props>()

const emit = defineEmits<{
  "update:modelValue": [file: File | null]
}>()

const isDragging = ref<boolean>(false)
</script>

<template>
  <div
    class="rounded-m border-outline-low relative h-[300px] border hover:border-[color:light-dark(color-mix(in_oklch,var(--color-primary)_80%,black),color-mix(in_oklch,var(--color-primary)_80%,white))]"
    :class="{ 'border-primary': isDragging }"
  >
    <p class="absolute top-[50%] w-full -translate-y-1/2 text-center">
      {{ text }}
    </p>
    <BInput
      type="file"
      class="absolute h-full w-full cursor-pointer opacity-0"
      event
      :id="id"
      :accept="accept"
      @dragover="isDragging = true"
      @dragenter="isDragging = true"
      @dragleave="isDragging = false"
      @dragend="isDragging = false"
      @drop="isDragging = false"
      @change="
        emit(
          'update:modelValue',
          $event.target.files && $event.target.files.length
            ? $event.target.files[0]
            : null,
        )
      "
      aria-label="Upload"
    />
  </div>
</template>
