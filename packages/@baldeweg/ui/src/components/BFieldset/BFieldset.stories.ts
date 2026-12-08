import preview from "../../../.storybook/preview"
import BFieldset from "./BFieldset.vue"

const meta = preview.meta({
  component: BFieldset,
  argTypes: {
    legend: { control: "text" },
  },
  tags: ["beta"],
})

export const General = meta.story({
  args: {
    legend: "Label",
  },
  render: (args) => ({
    components: { BFieldset },
    setup() {
      return { args }
    },
    template: `
      <BFieldset v-bind="args">
        <button>Submit</button>
      </BFieldset>
    `,
  }),
})
