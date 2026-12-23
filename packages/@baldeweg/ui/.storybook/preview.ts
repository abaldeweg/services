import type { Component } from "vue"
import { setup, definePreview } from "@storybook/vue3-vite"
import { createRouter, createMemoryHistory } from "vue-router"
import BApp from "../src/components/BApp/BApp.vue"
import { registerPlugins } from "../src/plugins"
import "../src/globals.css"
import addonA11y from "@storybook/addon-a11y"
import addonDocs from "@storybook/addon-docs"
import * as storybookAddonTagBadges from "storybook-addon-tag-badges/preview"

const mockRouter = createRouter({
  history: createMemoryHistory(),
  routes: [
    { name: "home", path: "/home", component: { template: "<div />" } },
    { path: "/:pathMatch(.*)*", component: { template: "<div />" } },
  ],
})

setup((app) => {
  registerPlugins(app)
  if (!app.config.globalProperties.$router) {
    app.use(mockRouter)
  }
})

export default definePreview({
  decorators: [
    (story) => ({
      components: { story: story as unknown as Component, BApp },
      template: "<BApp><story /></BApp>",
    }),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      disable: true,
    },
    docs: {
      toc: true,
    },
    a11y: {
      test: "todo",
    },
  },
  tags: ["autodocs"],
  addons: [addonA11y(), addonDocs(), storybookAddonTagBadges],
})
