<script setup lang="ts">
interface Props {
  modelValue: string
  name: string
  id: string
  label?: string
  hideLabel?: boolean
  help?: string
}

withDefaults(defineProps<Props>(), {
  hideLabel: false,
})

defineOptions({
  inheritAttrs: false,
})

const emit = defineEmits<{
  "update:modelValue": [value: string]
}>()
</script>

<template>
  <div class="mb-xl">
    <label :for="id" class="block">
      <span :class="['py-m block', { 'sr-only': hideLabel }]">{{ label }}</span>
      <span class="py-m block">
        <textarea
          class="p-l text-body rounded-m focus:border-primary border-outline bg-surface text-on-surface m-0 box-border w-full resize-y border hover:border-[color:light-dark(color-mix(in_oklch,var(--color-primary)_80%,black),color-mix(in_oklch,var(--color-primary)_80%,white))] focus:outline-none"
          v-bind="$attrs"
          :value="modelValue"
          :name="name"
          :id="id"
          @input="
            emit(
              'update:modelValue',
              ($event.target as HTMLTextAreaElement).value,
            )
          "
        />
      </span>
    </label>
    <p v-if="help" class="text-label text-on-surface-high">
      {{ help }}
    </p>
  </div>
</template>
