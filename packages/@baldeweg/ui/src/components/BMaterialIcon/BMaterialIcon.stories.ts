import preview from "../../../.storybook/preview"
import BMaterialIcon from "./BMaterialIcon.vue"

const meta = preview.meta({
  component: BMaterialIcon,
  argTypes: {
    size: {
      control: { type: "number" },
      description: "Sets the size of the icon in pixels",
    },
    color: {
      control: { type: "color" },
      description:
        "Sets the color of the icon. Accepts a string (e.g. hex code, custom properties)",
    },
    hover: {
      control: { type: "boolean" },
      description: "Enables hover effect",
    },
  },
  tags: ["experimental"],
})

export const Normal = meta.story({
  args: {
    size: 24,
    color: "#ffffff",
    hover: true,
  },
  render: (args) => ({
    components: { BMaterialIcon },
    setup() {
      return { args }
    },
    template: `<BMaterialIcon v-bind="args">home</BMaterialIcon>`,
  }),
})

export const Large = meta.story({
  args: {
    size: 48,
    color: "#ffffff",
    hover: true,
  },
  render: (args) => ({
    components: { BMaterialIcon },
    setup() {
      return { args }
    },
    template: `<BMaterialIcon v-bind="args">home</BMaterialIcon>`,
  }),
})

export const Colored = meta.story({
  args: {
    size: 24,
    color: "#ff0000",
    hover: true,
  },
  render: (args) => ({
    components: { BMaterialIcon },
    setup() {
      return { args }
    },
    template: `<BMaterialIcon v-bind="args">home</BMaterialIcon>`,
  }),
})
