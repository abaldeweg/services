import { describe, it, expect } from "vitest"
import * as utils from "./index.js"

describe("utils barrel", () => {
  it("exports namespaces for all submodules", () => {
    expect(Object.keys(utils).sort()).toEqual([
      "command",
      "dir",
      "file",
      "pkg",
      "string",
      "template",
    ])
  })

  it("exposes the methods inside each namespace", () => {
    expect(typeof utils.pkg.dirs).toBe("function")
    expect(typeof utils.pkg.exists).toBe("function")
    expect(typeof utils.dir.create).toBe("function")
    expect(typeof utils.file.read).toBe("function")
    expect(typeof utils.file.create).toBe("function")
    expect(typeof utils.file.copy).toBe("function")
    expect(typeof utils.template.render).toBe("function")
    expect(typeof utils.string.slug).toBe("function")
    expect(typeof utils.command.run).toBe("function")
  })
})
