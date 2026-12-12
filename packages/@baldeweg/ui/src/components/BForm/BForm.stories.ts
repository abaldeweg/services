import preview from "../../../.storybook/preview"
import BForm from "./BForm.vue"

const meta = preview.meta({
  title: "Components/BForm",
  component: BForm,
  tags: ["beta"],
})

export const Full = meta.story({
  render: () => ({
    components: { BForm },
    template: `
      <BForm>
        <p>Form content goes here</p>
        <template #buttons>
          <button type="submit">Submit</button>
          <button type="button">Cancel</button>
        </template>
      </BForm>
    `,
  }),
})
