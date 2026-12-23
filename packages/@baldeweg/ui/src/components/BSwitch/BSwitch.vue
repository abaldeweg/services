<script setup lang="ts">
interface Props {
  modelValue: boolean
  label: string
}

defineProps<Props>()

const emit = defineEmits<{
  "update:modelValue": [value: boolean]
}>()
</script>

<template>
  <div class="flex items-center">
    <button
      class="after:top-m after:left-m after:h-xl bg-on-surface-high after:bg-surface relative h-[30px] w-[50px] cursor-pointer rounded-full border-0 p-0 transition duration-200 after:absolute after:w-xl after:rounded-full"
      :class="{
        'bg-primary after:left-[calc(100%-5px)] after:translate-x-full':
          modelValue,
      }"
      @click="emit('update:modelValue', !modelValue)"
      :aria-label="label"
    />
    <div
      class="ml-l block cursor-pointer"
      @click="emit('update:modelValue', !modelValue)"
    >
      {{ label }}
    </div>
  </div>
</template>
