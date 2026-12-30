<script setup lang="ts">
interface Props {
  design?:
    | "primary"
    | "primary_danger"
    | "primary_wide"
    | "outline"
    | "outline_danger"
    | "outline_wide"
    | "text"
    | "text_danger"
}

withDefaults(defineProps<Props>(), {
  design: "primary",
})

const emit = defineEmits<{
  click: []
}>()
</script>

<template>
  <button
    class="text-body rounded-m font-body relative m-0 inline-block cursor-pointer overflow-hidden text-center no-underline"
    :class="{
      btn_primary:
        design === 'primary' ||
        design === 'primary_danger' ||
        design === 'primary_wide',
      btn_primary_danger: design === 'primary_danger',
      btn_primary_wide: design === 'primary_wide',
      btn_outline:
        design === 'outline' ||
        design === 'outline_danger' ||
        design === 'outline_wide',
      btn_outline_danger: design === 'outline_danger',
      btn_outline_wide: design === 'outline_wide',
      btn_text: design === 'text' || design === 'text_danger',
      btn_text_danger: design === 'text_danger',
    }"
    @click="emit('click')"
  >
    <slot />
  </button>
</template>

<style scoped>
.btn_primary {
  outline: 0;
  border: 0;
  background: var(--color-primary);
  padding: 6px 11px;
  color: var(--color-on-primary);
  opacity: 1;
  transition: background 0.3s;
}

.btn_primary:hover,
.btn_primary:focus {
  color: var(--color-on-primary);
  background: light-dark(
    color-mix(in oklch, var(--color-primary) 80%, black),
    color-mix(in oklch, var(--color-primary) 80%, white)
  );
}

.btn_primary_danger {
  background: var(--color-error);
  color: var(--color-on-error);
}

.btn_primary_danger:hover,
.btn_primary_danger:focus {
  background: light-dark(
    color-mix(in oklch, var(--color-error) 80%, black),
    color-mix(in oklch, var(--color-error) 80%, white)
  );
}

.btn_primary[disabled],
.btn_primary[disabled]:hover {
  background: var(--color-disabled);
  cursor: default;
}

.btn_primary_wide {
  width: 100%;
}

/* Outline */
.btn_outline {
  outline: 0;
  border: 1px solid var(--color-primary);
  background: var(--color-surface);
  padding: 5px 10px;
  color: var(--color-primary);
  transition: background 0.2s;
}

.btn_outline:hover,
.btn_outline:focus {
  background: light-dark(
    color-mix(in oklch, var(--color-primary-container) 80%, black),
    color-mix(in oklch, var(--color-primary-container) 80%, white)
  );
  color: var(--color-on-primary);
}

.btn_outline_danger {
  border-color: var(--color-error);
  color: var(--color-error);
}

.btn_outline_danger:hover,
.btn_outline_danger:focus {
  color: var(--color-error);
  background: light-dark(
    color-mix(in oklch, var(--color-error) 80%, black),
    color-mix(in oklch, var(--color-error) 80%, white)
  );
}

.btn_outline[disabled],
.btn_outline[disabled]:hover {
  background: transparent;
  border: 1px solid var(--color-disabled);
  color: var(--color-disabled);
  cursor: default;
}

.btn_outline_wide {
  width: 100%;
}

/* Text */
.btn_text {
  border: 0;
  background: transparent;
  color: var(--color-primary);
  padding: 5px 10px;
}

.btn_text_danger,
.btn_text_danger:hover {
  color: var(--color-error);
}

.btn_text[disabled],
.btn_text[disabled]:hover {
  color: var(--color-disabled);
  cursor: default;
}
</style>
