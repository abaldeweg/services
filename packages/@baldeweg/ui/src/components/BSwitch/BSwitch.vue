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
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    class="flex cursor-pointer items-center border-0 bg-transparent p-0 text-left"
    @click="emit('update:modelValue', !modelValue)"
  >
    <span
      class="after:top-m after:left-m after:h-xl bg-on-surface-high after:bg-surface relative block h-[30px] w-[50px] rounded-full p-0 transition duration-200 after:absolute after:w-xl after:rounded-full"
      :class="{
        'bg-primary after:left-[calc(100%-5px)] after:translate-x-full':
          modelValue,
      }"
      aria-hidden="true"
    />
    <span class="ml-l block">{{ label }}</span>
  </button>
</template>
