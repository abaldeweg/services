import preview from "../../../.storybook/preview"
import BSpinner from "./BSpinner.vue"

const meta = preview.meta({
  component: BSpinner,
  tags: ["beta"],
  argTypes: {
    size: {
      control: { type: "select" },
      options: ["s", "m", "l"],
      description: "Controls the size of the spinner",
    },
  },
})

export const Size = meta.story({
  args: {
    size: "l",
  },
  render: (args) => ({
    components: { BSpinner },
    setup() {
      return { args }
    },
    template: `<BSpinner v-bind="args" />`,
  }),
})
