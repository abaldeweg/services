import preview from "../../../.storybook/preview"
import BSwitch from "./BSwitch.vue"

const meta = preview.meta({
  component: BSwitch,
  tags: ["beta"],
  argTypes: {
    modelValue: { control: "boolean" },
    label: { control: "text" },
  },
})

export const Full = meta.story({
  args: {
    modelValue: true,
    label: "Label",
  },
  render: (args) => ({
    components: { BSwitch },
    setup() {
      return { args }
    },
    template: `<BSwitch v-bind="args" />`,
  }),
})
