<script setup lang="ts">
interface Props {
  size?: "s" | "m" | "l"
}

withDefaults(defineProps<Props>(), {
  size: "l",
})
</script>

<template>
  <div
    class="border-t-primary border-outline-low animate-spin rounded-full"
    :class="{
      'h-xl w-xl border-2': size === 's',
      'h-[40px] w-[40px] border-4': size === 'm',
      'h-2xl w-2xl border-6': size === 'l',
    }"
  />
</template>
