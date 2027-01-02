<script setup lang="ts">
import { useSlots } from "vue"

interface Props {
  modelValue: boolean
  position?: "left" | "right"
  width?: string
  permanent?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  position: "left",
  width: "300px",
  permanent: false,
})

const emit = defineEmits<{
  "update:modelValue": [value: boolean]
}>()

const slots = useSlots()
</script>

<template>
  <Transition name="panel_overlay" v-if="!props.permanent">
    <button
      type="button"
      tabindex="-1"
      aria-label="Close panel"
      class="panel_overlay top-none bottom-none left-none right-none bg-surface absolute z-3 cursor-default border-0 p-0 opacity-70 print:hidden"
      @click="emit('update:modelValue', false)"
      v-if="modelValue"
    />
  </Transition>

  <Transition name="panel_container">
    <div
      class="panel_container top-none bottom-none bg-surface fixed z-3 flex w-[calc(100%-20px)] flex-col print:hidden"
      :class="{
        'panel_position_left left-none border-outline-low border-r':
          position === 'left',
        'panel_position_right right-none border-outline-low border-l':
          position === 'right',
        panel_permanent: permanent,
      }"
      v-if="modelValue"
      :style="{
        maxWidth: width,
      }"
    >
      <div class="border-outline-low border-b" v-if="slots.header">
        <slot name="header" />
      </div>
      <div class="panel_content max-h-screen grow overflow-y-auto">
        <slot />
      </div>
      <div class="border-outline-low border-t" v-if="slots.footer">
        <slot name="footer" />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
/* transition overlay */
.panel_overlay-enter-active,
.panel_overlay-leave-active {
  transition: opacity 0.5s ease;
}

.panel_overlay-enter-from,
.panel_overlay-leave-to {
  opacity: 0;
}

/* transition container */
.panel_container-enter-active {
  transition: all 0.5s ease-out;
}

.panel_container-leave-active {
  transition: all 0.5s ease-in;
}

.panel_container-enter-from,
.panel_container-leave-to {
  opacity: 0;
}

.panel_container-enter-from.panel_position_left,
.panel_container-leave-to.panel_position_left {
  transform: translateX(-300px);
}

.panel_container-enter-from.panel_position_right,
.panel_container-leave-to.panel_position_right {
  transform: translateX(300px);
}
</style>
