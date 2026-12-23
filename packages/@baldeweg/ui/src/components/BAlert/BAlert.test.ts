import { describe, it, expect } from "vitest"
import { mount } from "@vue/test-utils"
import BAlert from "./BAlert.vue"

describe("BAlert", () => {
  it("shows BAlert", () => {
    expect(BAlert).toBeTruthy()
  })

  it("sets alert_info class", () => {
    const wrapper = mount(BAlert, {
      props: {
        type: "info",
      },
      global: {
        stubs: {
          BMaterialIcon: true,
        },
      },
    })
    expect(wrapper.classes()).toContain("text-info")
  })

  it("sets alert_danger class", () => {
    const wrapper = mount(BAlert, {
      props: {
        type: "danger",
      },
      global: {
        stubs: {
          BMaterialIcon: true,
        },
      },
    })
    expect(wrapper.classes()).toContain("text-error")
    expect(wrapper.classes()).toContain("border-error")
    expect(wrapper.classes()).not.toContain("border-info")
  })

  it("sets alert_warning class", () => {
    const wrapper = mount(BAlert, {
      props: {
        type: "warning",
      },
      global: {
        stubs: {
          BMaterialIcon: true,
        },
      },
    })
    expect(wrapper.classes()).toContain("text-warning")
  })

  it("sets alert_success class", () => {
    const wrapper = mount(BAlert, {
      props: {
        type: "success",
      },
      global: {
        stubs: {
          BMaterialIcon: true,
        },
      },
    })
    expect(wrapper.classes()).toContain("text-success")
  })

  it("uses info type by default", () => {
    const wrapper = mount(BAlert, {
      global: {
        stubs: {
          BMaterialIcon: true,
        },
      },
    })
    expect(wrapper.classes()).toContain("text-info")
  })
})
