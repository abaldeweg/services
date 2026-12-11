import preview from "../../../.storybook/preview"
import BSliderItem from "./BSliderItem.vue"

const meta = preview.meta({
  component: BSliderItem,
  argTypes: {
    size: {
      control: { type: "select" },
      options: ["xs", "s", "m", "l", "xl"],
    },
  },
  tags: ["experimental"],
})

export const Base = meta.story({
  args: {
    size: "m",
  },
  render: (args) => ({
    components: { BSliderItem },
    setup() {
      return { args }
    },
    template: '<BSliderItem v-bind="args">Slider Item Content</BSliderItem>',
  }),
})

export const ExtraSmall = meta.story({
  args: {
    size: "xs",
  },
  render: (args) => ({
    components: { BSliderItem },
    setup() {
      return { args }
    },
    template: '<BSliderItem v-bind="args">Slider Item Content</BSliderItem>',
  }),
})

export const Small = meta.story({
  args: {
    size: "s",
  },
  render: (args) => ({
    components: { BSliderItem },
    setup() {
      return { args }
    },
    template: '<BSliderItem v-bind="args">Slider Item Content</BSliderItem>',
  }),
})

export const Medium = meta.story({
  args: {
    size: "m",
  },
  render: (args) => ({
    components: { BSliderItem },
    setup() {
      return { args }
    },
    template: '<BSliderItem v-bind="args">Slider Item Content</BSliderItem>',
  }),
})

export const Large = meta.story({
  args: {
    size: "l",
  },
  render: (args) => ({
    components: { BSliderItem },
    setup() {
      return { args }
    },
    template: '<BSliderItem v-bind="args">Slider Item Content</BSliderItem>',
  }),
})

export const ExtraLarge = meta.story({
  args: {
    size: "xl",
  },
  render: (args) => ({
    components: { BSliderItem },
    setup() {
      return { args }
    },
    template: '<BSliderItem v-bind="args">Slider Item Content</BSliderItem>',
  }),
})

export const WithCustomContent = meta.story({
  args: {
    size: "m",
  },
  render: (args) => ({
    components: { BSliderItem },
    setup() {
      return { args }
    },
    template: `
      <BSliderItem v-bind="args">
        <div style="padding: 20px; background-color:rgb(0, 0, 0); border-radius: 4px; text-align: center;">
          <h3>Custom Content</h3>
          <p>You can place any content inside the slider item.</p>
        </div>
      </BSliderItem>
    `,
  }),
})
