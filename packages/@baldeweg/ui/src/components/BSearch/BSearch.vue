<script setup lang="ts">
import { onMounted, ref } from "vue"

interface Props {
  modelValue: string
  placeholder?: string
  filter?: boolean
  branded?: boolean
  focus?: boolean
  reset?: boolean
  resetLabel?: string
  filterLabel?: string
  searchLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: "",
  filter: false,
  branded: false,
  focus: false,
  reset: false,
  resetLabel: "Reset",
  filterLabel: "Filter",
  searchLabel: "Search",
})

const emit = defineEmits<{
  reset: []
  input: [value: string]
  "update:modelValue": [value: string]
  submit: [event: SubmitEvent]
  filter: []
}>()

const searchInput = ref<HTMLInputElement | null>(null)

onMounted(() => {
  if (props.focus) searchInput.value?.focus()
})
</script>

<template>
  <form
    class="search small:flex rounded-m border-outline block grow items-center border"
    :class="{ 'border-primary': branded }"
    @submit.prevent="emit('submit', $event)"
  >
    <input
      ref="searchInput"
      type="search"
      class="search_input small:w-auto p-m pl-l m-none text-body rounded-m bg-surface text-on-surface font-body w-full grow border-none outline-none"
      :placeholder="placeholder"
      :value="modelValue"
      @input="
        emit('update:modelValue', ($event.target as HTMLInputElement).value)
      "
      aria-label="Search"
    />
    <div class="small:w-auto w-full text-right">
      <button
        type="reset"
        class="py-m px-l m-none text-on-surface-low cursor-pointer border-none bg-transparent"
        :class="{ 'text-primary': branded }"
        @click="emit('reset')"
        v-if="reset"
      >
        <BMaterialIcon :size="22" :aria-label="resetLabel" hover>
          close
        </BMaterialIcon>
      </button>
      <button
        type="button"
        class="py-m px-l m-none text-on-surface-low cursor-pointer border-none bg-transparent"
        :class="{ 'text-primary': branded }"
        @click="emit('filter')"
        v-if="filter"
      >
        <BMaterialIcon :size="22" :aria-label="filterLabel" hover>
          filter_alt
        </BMaterialIcon>
      </button>
      <button
        class="py-m px-l m-none text-on-surface-low cursor-pointer border-none bg-transparent"
        :class="{ 'text-primary': branded }"
      >
        <BMaterialIcon
          :size="22"
          :isPrimary="branded"
          :aria-label="searchLabel"
          hover
        >
          search
        </BMaterialIcon>
      </button>
    </div>
  </form>
</template>

<style scoped>
.search_input::-webkit-search-cancel-button {
  -webkit-appearance: none;
}

input[type="search"]::-ms-clear {
  display: none;
  width: 0;
  height: 0;
}
</style>
