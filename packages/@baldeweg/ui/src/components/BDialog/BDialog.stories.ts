import preview from "../../../.storybook/preview"
import BDialog from "./BDialog.vue"

const meta = preview.meta({
  component: BDialog,
  argTypes: {
    modelValue: {
      control: { type: "boolean" },
      description: "Controls the visibility of the dialog",
    },
    canClose: {
      control: { type: "boolean" },
      description: "Whether the dialog can be closed by clicking the overlay",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "A dialog component that can be toggled on/off and contain custom content and actions.",
      },
    },
    actions: {
      handles: ["update:modelValue"],
    },
  },
  tags: ["experimental"],
})

const dialogTemplate = `
    <div>
      <button @click="args.modelValue = true">Open Dialog</button>
      <BDialog v-model:modelValue="args.modelValue" :canClose="args.canClose">
        <template #default>
          <h2>Dialog Title</h2>
          <p>This is the content of the dialog. You can put any content here.</p>
        </template>
        <template #actions>
          <button @click="args.modelValue = false">Close</button>
          <button @click="args.modelValue = false" class="ml-l">Submit</button>
        </template>
      </BDialog>
    </div>
  `

export const Base = meta.story({
  args: {
    modelValue: true,
    canClose: false,
  },
  render: (args) => ({
    components: { BDialog },
    setup() {
      return { args }
    },
    template: dialogTemplate,
  }),
})

export const Closable = meta.story({
  args: {
    modelValue: true,
    canClose: true,
  },
  render: (args) => ({
    components: { BDialog },
    setup() {
      return { args }
    },
    template: dialogTemplate,
  }),
})
