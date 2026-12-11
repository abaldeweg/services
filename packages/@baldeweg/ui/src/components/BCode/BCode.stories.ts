import preview from "../../../.storybook/preview"

import BCode from "./BCode.vue"

const meta = preview.meta({
  component: BCode,
  tags: ["beta"],
  argTypes: {
    default: {
      control: "text",
      description: "The content to be displayed inside the code block",
    },
  },
})

export const General = meta.story({
  args: {
    default: 'const example = "test";\nconsole.log(example);',
  },
})
