import preview from "../../../.storybook/preview"
import BContainer from "./BContainer.vue"

const meta = preview.meta({
  component: BContainer,
  argTypes: {
    size: {
      control: { type: "select" },
      options: ["l", "m", "s"],
    },
    align: {
      control: { type: "select" },
      options: ["left", "right", "center"],
    },
  },
  tags: ["experimental"],
})

export const Size = meta.story({
  args: {
    size: "l",
    align: "left",
  },
  render: (args) => ({
    components: { BContainer },
    setup() {
      return { args }
    },
    template: `<BContainer v-bind="args">This is content inside the container.</BContainer>`,
  }),
})

export const Align = meta.story({
  args: {
    size: "l",
    align: "right",
  },
  render: (args) => ({
    components: { BContainer },
    setup() {
      return { args }
    },
    template: `<BContainer v-bind="args">This is content inside the container.</BContainer>`,
  }),
})
