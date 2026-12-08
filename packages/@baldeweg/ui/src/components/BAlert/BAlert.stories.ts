import preview from "../../../.storybook/preview"

import BAlert from "./BAlert.vue"

const meta = preview.meta({
  component: BAlert,
  argTypes: {
    type: {
      control: {
        type: "select",
      },
      options: ["info", "danger", "warning", "success"],
    },
    closable: { control: "boolean" },
  },
  tags: ["beta"],
})

export const Type = meta.story({
  args: {
    type: "info",
    closable: false,
  },
  render: (args) => ({
    components: { BAlert },
    setup() {
      return { args }
    },
    template: `<BAlert v-bind="args">This is an alert message.</BAlert>`,
  }),
})

export const Closable = meta.story({
  args: {
    type: "info",
    closable: true,
  },
  render: (args) => ({
    components: {
      BAlert,
    },
    setup() {
      return { args }
    },
    template: `<BAlert v-bind="args">This is an alert message.</BAlert>`,
  }),
})
