import preview from "../../../.storybook/preview"
import { action } from "storybook/actions"
import BButton from "./BButton.vue"

const meta = preview.meta({
  component: BButton,
  tags: ["alpha"],
  argTypes: {
    design: {
      control: { type: "select" },
      options: [
        "primary",
        "primary_danger",
        "primary_wide",
        "outline",
        "outline_danger",
        "outline_wide",
        "text",
        "text_danger",
      ],
    },
  },
  args: { onClick: action("clicked") },
})

export const Primary = meta.story({
  args: {
    default: "Send",
    design: "primary",
  },
  render: (args) => ({
    components: { BButton },
    setup() {
      return { args }
    },
    template: `<BButton v-bind="args">{{ args.default }}</BButton>`,
  }),
})

export const Secondary = meta.story({
  args: {
    default: "Send",
    design: "primary_danger",
  },
  render: (args) => ({
    components: { BButton },
    setup() {
      return { args }
    },
    template: `<BButton v-bind="args">{{ args.default }}</BButton>`,
  }),
})

export const PrimaryWide = meta.story({
  args: {
    default: "Send",
    design: "primary_wide",
  },
  render: (args) => ({
    components: { BButton },
    setup() {
      return { args }
    },
    template: `<BButton v-bind="args">{{ args.default }}</BButton>`,
  }),
})

export const Outline = meta.story({
  args: {
    default: "Send",
    design: "outline",
  },
  render: (args) => ({
    components: { BButton },
    setup() {
      return { args }
    },
    template: `<BButton v-bind="args">{{ args.default }}</BButton>`,
  }),
})

export const OutlineDanger = meta.story({
  args: {
    default: "Send",
    design: "outline_danger",
  },
  render: (args) => ({
    components: { BButton },
    setup() {
      return { args }
    },
    template: `<BButton v-bind="args">{{ args.default }}</BButton>`,
  }),
})

export const OutlineWide = meta.story({
  args: {
    default: "Send",
    design: "outline_wide",
  },
  render: (args) => ({
    components: { BButton },
    setup() {
      return { args }
    },
    template: `<BButton v-bind="args">{{ args.default }}</BButton>`,
  }),
})

export const Text = meta.story({
  args: {
    default: "Send",
    design: "text",
  },
  render: (args) => ({
    components: { BButton },
    setup() {
      return { args }
    },
    template: `<BButton v-bind="args">{{ args.default }}</BButton>`,
  }),
})

export const TextDanger = meta.story({
  args: {
    default: "Send",
    design: "text_danger",
  },
  render: (args) => ({
    components: { BButton },
    setup() {
      return { args }
    },
    template: `<BButton v-bind="args">{{ args.default }}</BButton>`,
  }),
})
