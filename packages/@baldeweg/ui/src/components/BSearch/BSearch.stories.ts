import preview from "../../../.storybook/preview"
import { action } from "storybook/actions"
import BSearch from "./BSearch.vue"

const meta = preview.meta({
  component: BSearch,
  parameters: {
    actions: {
      handles: ["submit", "reset", "filter", "update:modelValue"],
    },
  },
  argTypes: {
    modelValue: { control: { type: "text" } },
    placeholder: { control: { type: "text" } },
    filter: { control: { type: "boolean" } },
    branded: { control: { type: "boolean" } },
    focus: { control: { type: "boolean" } },
    reset: { control: { type: "boolean" } },
    resetLabel: { control: { type: "text" } },
    filterLabel: { control: { type: "text" } },
    searchLabel: { control: { type: "text" } },
  },
  tags: ["experimental"],
})

export const Neutral = meta.story({
  args: {
    modelValue: "",
    placeholder: "Search",
    searchLabel: "Search",
    filter: true,
    branded: false,
    focus: false,
    reset: true,
    resetLabel: "Reset",
    filterLabel: "Filter",
    "onUpdate:modelValue": action("update:modelValue"),
    onSubmit: action("submit"),
    onReset: action("reset"),
    onFilter: action("filter"),
  },
  render: (args) => ({
    components: { BSearch },
    setup() {
      return { args }
    },
    template: '<BSearch v-bind="args" />',
  }),
})

export const Branded = meta.story({
  args: {
    modelValue: "",
    placeholder: "Search",
    searchLabel: "Search",
    filter: true,
    branded: true,
    focus: false,
    reset: true,
    resetLabel: "Reset",
    filterLabel: "Filter",
    "onUpdate:modelValue": action("update:modelValue"),
    onSubmit: action("submit"),
    onReset: action("reset"),
    onFilter: action("filter"),
  },
  render: (args) => ({
    components: { BSearch },
    setup() {
      return { args }
    },
    template: '<BSearch v-bind="args" />',
  }),
})
