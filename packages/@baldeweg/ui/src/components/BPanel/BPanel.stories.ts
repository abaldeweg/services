import preview from "../../../.storybook/preview"
import BPanel from "./BPanel.vue"

const meta = preview.meta({
  component: BPanel,
  argTypes: {
    position: {
      control: { type: "radio" },
      options: ["left", "right"],
      description: "The position of the panel",
    },
    width: {
      control: { type: "text" },
      description: "The width of the panel",
    },
    modelValue: {
      control: { type: "boolean" },
      description: "Controls the visibility of the panel",
    },
    permanent: {
      control: { type: "boolean" },
      description:
        "If true, panel is always shown, no overlay, and margin is added",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "A sliding panel component that can be positioned on the left or right side of the screen.",
      },
    },
    actions: {
      handles: ["update:modelValue"],
    },
  },
  tags: ["experimental"],
})

const panelTemplate = `
    <div :style="args.modelValue && args.permanent ? { marginLeft: args.position === 'left' ? args.width : undefined, marginRight: args.position === 'right' ? args.width : undefined } : {}">
      <div :style="{margin: 'auto', width: '500px'}">
        <p>Text Text Text Text Text Text Text Text Text Text Text Text Text Text Text Text Text Text Text Text Text Text Text Text Text </p>
        <button @click="args.modelValue = true">Open Panel</button>
      </div>
    </div>
    <BPanel v-bind="args" @update:modelValue="args.modelValue = $event">
      <template #header v-if="args.showHeader">
        <div style="padding: 1rem;">
          <h2>Panel Header</h2>
        </div>
      </template>

      <div style="padding: 1rem;">
        <h3>Panel Content</h3>
        <p>This is the main content of the panel.</p>
      </div>

      <template #footer v-if="args.showFooter">
        <div style="padding: 1rem;">
          <button @click="args.modelValue = false">Close</button>
        </div>
      </template>
    </BPanel>
  `

export const Left = meta.story({
  args: {
    modelValue: true,
    position: "left",
    width: "300px",
    permanent: false,
  },
  render: (args) => ({
    components: { BPanel },
    setup() {
      return { args }
    },
    template: panelTemplate,
  }),
})

export const Right = meta.story({
  args: {
    modelValue: true,
    position: "right",
    width: "300px",
    permanent: false,
  },
  render: (args) => ({
    components: { BPanel },
    setup() {
      return { args }
    },
    template: panelTemplate,
  }),
})

export const Width = meta.story({
  args: {
    modelValue: true,
    position: "left",
    width: "500px",
    permanent: false,
  },
  render: (args) => ({
    components: { BPanel },
    setup() {
      return { args }
    },
    template: panelTemplate,
  }),
})

export const Permanent = meta.story({
  args: {
    modelValue: true,
    position: "left",
    width: "300px",
    permanent: true,
  },
  render: (args) => ({
    components: { BPanel },
    setup() {
      return { args }
    },
    template: panelTemplate,
  }),
})
