import preview from "../../../.storybook/preview"
import BDivider from "./BDivider.vue"

const meta = preview.meta({
  component: BDivider,
  tags: ["beta"],
})

export const General = meta.story({
  render: (args) => ({
    components: { BDivider },
    setup() {
      return { args }
    },
    template: `<BDivider v-bind="args" />`,
  }),
})
