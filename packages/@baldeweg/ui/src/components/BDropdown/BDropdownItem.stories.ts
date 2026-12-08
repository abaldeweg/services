import preview from "../../../.storybook/preview"
import BDropdownItem from "./BDropdownItem.vue"
import BMaterialIcon from "../BMaterialIcon/BMaterialIcon.vue"

const meta = preview.meta({
  component: BDropdownItem,
  tags: ["experimental"],
  argTypes: {
    bold: {
      control: "boolean",
      description: "Makes the text bold",
    },
    noHover: {
      control: "boolean",
      description: "Disables hover effect",
    },
    icon: {
      control: "text",
      description: "Material icon name to display",
    },
  },
})

export const Base = meta.story({
  render: (args) => ({
    components: { BDropdownItem, BMaterialIcon },
    setup() {
      return { args }
    },
    template:
      '<BDropdownItem v-bind="args">Combined Properties</BDropdownItem>',
  }),
})

export const Icon = meta.story({
  render: (args) => ({
    components: { BDropdownItem, BMaterialIcon },
    setup() {
      return { args }
    },
    template:
      '<BDropdownItem v-bind="args">Dropdown Item with Icon</BDropdownItem>',
  }),
  args: {
    icon: "settings",
  },
})

export const Bold = meta.story({
  render: (args) => ({
    components: { BDropdownItem, BMaterialIcon },
    setup() {
      return { args }
    },
    template: '<BDropdownItem v-bind="args">Bold Dropdown Item</BDropdownItem>',
  }),
  args: {
    bold: true,
  },
})

export const Hover = meta.story({
  render: (args) => ({
    components: { BDropdownItem, BMaterialIcon },
    setup() {
      return { args }
    },
    template:
      '<BDropdownItem v-bind="args">Dropdown Item without Hover</BDropdownItem>',
  }),
  args: {
    noHover: true,
  },
})
