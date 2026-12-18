<script setup lang="ts">
import { ref, computed } from "vue"

interface Props {
  type?: "info" | "danger" | "warning" | "success"
  closable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: "info",
  closable: false,
})

const showAlert = ref<boolean>(false)

const typeClass = computed<Record<string, boolean>>(
  (): Record<string, boolean> => ({
    "border-info": props.type === "info",
    "text-info": props.type === "info",
    "border-error": props.type === "danger",
    "text-error": props.type === "danger",
    "border-warning": props.type === "warning",
    "text-warning": props.type === "warning",
    "border-success": props.type === "success",
    "text-success": props.type === "success",
  }),
)
</script>

<template>
  <div
    class="gap-xl p-xl my-l rounded-m box-border flex border"
    :class="typeClass"
    v-if="!showAlert"
  >
    <BMaterialIcon :size="20" class="select-none">info</BMaterialIcon>
    <div class="flex-1">
      <slot />
    </div>
    <BMaterialIcon :size="20" @click="showAlert = true" hover v-if="closable">
      close
    </BMaterialIcon>
  </div>
</template>
