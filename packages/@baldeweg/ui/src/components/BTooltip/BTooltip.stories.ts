import preview from "../../../.storybook/preview"
import BTooltip from "./BTooltip.vue"

const meta = preview.meta({
  component: BTooltip,
  argTypes: {
    position: {
      control: { type: "select" },
      options: ["top", "bottom", "left", "right"],
      description: "Position of the tooltip",
      table: {
        defaultValue: { summary: "top" },
      },
    },
    text: {
      control: { type: "text" },
      description: "Text content of the tooltip",
    },
  },
  tags: ["experimental"],
})

export const General = meta.story({
  args: {
    text: "This is a tooltip",
    position: "top",
  },
  render: (args) => ({
    components: { BTooltip },
    setup() {
      return { args }
    },
    template: `
      <div style="display: flex; justify-content: center; align-items: center; height: 100vh;">
        <BTooltip v-bind="args">
          <button>Hover me</button>
        </BTooltip>
      </div>
    `,
  }),
})
export const Bottom = meta.story({
  args: {
    text: "This is a bottom tooltip",
    position: "bottom",
  },
  render: (args) => ({
    components: { BTooltip },
    setup() {
      return { args }
    },
    template: `
      <div style="display: flex; justify-content: center; align-items: center; height: 100vh;">
        <BTooltip v-bind="args">
          <button>Hover me</button>
        </BTooltip>
      </div>
    `,
  }),
})

export const Left = meta.story({
  args: {
    text: "This is a left tooltip",
    position: "left",
  },
  render: (args) => ({
    components: { BTooltip },
    setup() {
      return { args }
    },
    template: `
      <div style="display: flex; justify-content: center; align-items: center; height: 100vh;">
        <BTooltip v-bind="args">
          <button>Hover me</button>
        </BTooltip>
      </div>
    `,
  }),
})

export const Right = meta.story({
  args: {
    text: "This is a right tooltip",
    position: "right",
  },
  render: (args) => ({
    components: { BTooltip },
    setup() {
      return { args }
    },
    template: `
      <div style="display: flex; justify-content: center; align-items: center; height: 100vh;">
        <BTooltip v-bind="args">
          <button>Hover me</button>
        </BTooltip>
      </div>
    `,
  }),
})

export const LongText = meta.story({
  args: {
    text: "This is a tooltip with a very long text content that demonstrates how the component handles wrapping larger amounts of content.",
    position: "top",
  },
  render: (args) => ({
    components: { BTooltip },
    setup() {
      return { args }
    },
    template: `
      <div style="display: flex; justify-content: center; align-items: center; height: 100vh;">
        <BTooltip v-bind="args">
          <button>Hover me</button>
        </BTooltip>
      </div>
    `,
  }),
})
