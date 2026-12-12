import preview from "../../../.storybook/preview"
import BDropdown from "./BDropdown.vue"
import DropdownItem from "./BDropdownItem.vue"

const meta = preview.meta({
  component: BDropdown,
  tags: ["experimental"],
  argTypes: {
    position: {
      control: { type: "select" },
      options: ["selector", "mouse", "bottom"],
    },
    align: {
      control: { type: "select" },
      options: ["bottom", "top", "left", "right"],
    },
    keepOpen: {
      control: "boolean",
    },
  },
})

const dropdownTemplate = `
  <div style="display: flex; justify-content: center; align-items: center; min-height: 350px;">
    <BDropdown v-bind="args">
      <template #selector>
        <button>
          Click to open dropdown
        </button>
      </template>
      <DropdownItem>Item 1</DropdownItem>
      <DropdownItem>Item 2</DropdownItem>
      <DropdownItem>Item 3</DropdownItem>
    </BDropdown>
  </div>
`

export const AlignBottom = meta.story({
  args: {
    align: "bottom",
  },
  render: (args) => ({
    components: { BDropdown, DropdownItem },
    setup() {
      return { args }
    },
    template: dropdownTemplate,
  }),
})

export const AlignTop = meta.story({
  args: {
    align: "top",
  },
  render: (args) => ({
    components: { BDropdown, DropdownItem },
    setup() {
      return { args }
    },
    template: dropdownTemplate,
  }),
})

export const AlignLeft = meta.story({
  args: {
    align: "left",
  },
  render: (args) => ({
    components: { BDropdown, DropdownItem },
    setup() {
      return { args }
    },
    template: dropdownTemplate,
  }),
})

export const AlignRight = meta.story({
  args: {
    align: "right",
  },
  render: (args) => ({
    components: { BDropdown, DropdownItem },
    setup() {
      return { args }
    },
    template: dropdownTemplate,
  }),
})

export const PositionMouse = meta.story({
  args: {
    position: "mouse",
  },
  render: (args) => ({
    components: { BDropdown, DropdownItem },
    setup() {
      return { args }
    },
    template: dropdownTemplate,
  }),
})

export const KeepOpen = meta.story({
  args: {
    keepOpen: true,
  },
  render: (args) => ({
    components: { BDropdown, DropdownItem },
    setup() {
      return { args }
    },
    template: dropdownTemplate,
  }),
})
