<script setup lang="ts">
interface Props {
  modelValue: string
  type?:
    | "date"
    | "color"
    | "datetime-local"
    | "email"
    | "month"
    | "number"
    | "password"
    | "range"
    | "search"
    | "tel"
    | "text"
    | "time"
    | "url"
    | "week"
    | "file"
  name: string
  id: string
  label?: string
  help?: string
  hideLabel?: boolean
}

withDefaults(defineProps<Props>(), {
  type: "text",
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
        <input
          :class="[
            'p-l text-body rounded-m border-outline bg-surface text-on-surface m-0 box-border w-full border',
            'focus:border-primary hover:border-[color:light-dark(color-mix(in_oklch,var(--color-primary)_80%,black),color-mix(in_oklch,var(--color-primary)_80%,white))] focus:outline-none',
            type === 'color' && 'h-[40px] w-[90px]',
            type === 'range' && 'p-0',
          ]"
          v-bind="$attrs"
          :type="type"
          :value="type === 'file' ? '' : modelValue"
          :name="name"
          :id="id"
          @input="
            emit('update:modelValue', ($event.target as HTMLInputElement).value)
          "
        />
      </span>
    </label>
    <p v-if="help" class="text-label text-on-surface-high">
      {{ help }}
    </p>
  </div>
</template>
