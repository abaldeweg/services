import { describe, it, expect } from "vitest"
import { mount } from "@vue/test-utils"
import { createRouter, createMemoryHistory } from "vue-router"
import BNavigationItem from "./BNavigationItem.vue"

const ACTIVE_BG_CLASS = /\sbg-surface-container(?:\s|$)/

/**
 * Creates a fresh in-memory router with common test routes.
 */
const createTestRouter = async (initialPath = "/") => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { name: "home", path: "/", component: { template: "<div />" } },
      { name: "inbox", path: "/inbox", component: { template: "<div />" } },
    ],
  })
  await router.push(initialPath)
  await router.isReady()
  return router
}

describe("BNavigationItem", () => {
  // general
  it("shows BNavigationItem", () => {
    expect(BNavigationItem).toBeTruthy()
  })

  // border
  it("does not apply a border class when border is none", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      props: { border: "none" },
      global: { plugins: [router] },
    })
    expect(wrapper.classes()).not.toContain("border-primary-container")
    expect(wrapper.classes()).not.toContain("border-outline-low")
  })

  it("applies border-primary-container class", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      props: { border: "primary" },
      global: { plugins: [router] },
    })
    expect(wrapper.classes()).toContain("border-primary-container")
  })

  it("applies border-outline-low class", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      props: { border: "neutral" },
      global: { plugins: [router] },
    })
    expect(wrapper.classes()).toContain("border-outline-low")
  })

  // background
  it("does not apply a background class when background is none", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      props: { background: "none" },
      global: { plugins: [router] },
    })
    expect(wrapper.classes()).not.toContain("bg-primary-container")
    expect(wrapper.classes()).not.toContain("bg-surface-container")
  })

  it("applies bg-primary-container class", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      props: { background: "primary" },
      global: { plugins: [router] },
    })
    expect(wrapper.classes()).toContain("bg-primary-container")
  })

  it("applies bg-surface-container class", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      props: { background: "neutral" },
      global: { plugins: [router] },
    })
    expect(wrapper.classes()).toContain("bg-surface-container")
  })

  // direction
  it("does not apply flex-col class for horizontal direction", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      props: { direction: "horizontal" },
      global: { plugins: [router] },
    })
    expect(wrapper.find(".navigation_link").classes()).not.toContain("flex-col")
  })

  it("applies flex-col class for vertical direction", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      props: { direction: "vertical" },
      global: { plugins: [router] },
    })
    expect(wrapper.find(".navigation_link").classes()).toContain("flex-col")
  })

  // route
  it("resolves a route object to an href", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      props: { route: { path: "/inbox" } },
      global: { plugins: [router] },
    })
    expect(wrapper.find("a").attributes("href")).toBe("/inbox")
  })

  it("uses an external URL string directly as href", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      props: { route: "https://localhost" },
      global: { plugins: [router] },
    })
    expect(wrapper.find("a").attributes("href")).toBe("https://localhost")
  })

  it("applies bg-surface-container class when the route matches the current path", async () => {
    const router = await createTestRouter("/inbox")
    const wrapper = mount(BNavigationItem, {
      props: { route: { path: "/inbox" } },
      global: { plugins: [router] },
    })
    expect(wrapper.classes()).toContain("bg-surface-container")
  })

  it("does not apply bg-surface-container class when the route does not match", async () => {
    const router = await createTestRouter("/")
    const wrapper = mount(BNavigationItem, {
      props: { route: { path: "/inbox" } },
      global: { plugins: [router] },
    })
    const classes = wrapper.classes().join(" ")
    const hasActiveBg = ACTIVE_BG_CLASS.test(" " + classes)
    expect(hasActiveBg).toBe(false)
  })

  // icon
  it("does not render the icon wrapper when icon prop is not provided", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      global: { plugins: [router] },
    })
    expect(wrapper.find(".navigation_icon").exists()).toBe(false)
  })

  it("renders icon prop", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      props: { icon: "inbox" },
      global: { plugins: [router] },
    })
    expect(wrapper.find(".navigation_icon").exists()).toBe(true)
  })

  // badge
  it("does not render the badge wrapper when badge prop is not provided", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      global: { plugins: [router] },
    })
    expect(wrapper.find(".navigation_badge").exists()).toBe(false)
  })

  it("renders badge content", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      props: { badge: "4" },
      global: { plugins: [router] },
    })
    expect(wrapper.find(".navigation_badge").exists()).toBe(true)
    expect(wrapper.find(".navigation_badge").text()).toBe("4")
  })

  // slots
  it("renders default slot content", async () => {
    const router = await createTestRouter()
    const wrapper = mount(BNavigationItem, {
      slots: { default: "Inbox" },
      global: { plugins: [router] },
    })
    expect(wrapper.find(".navigation_title").text()).toBe("Inbox")
  })
})
