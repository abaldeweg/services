import { join } from "path"
import { describe, it, expect } from "vitest"
import { getSourcePath, getTargetPath } from "./paths.js"

describe("shared/paths", () => {
  it("getSourcePath resolves inside the templates directory of a profile", () => {
    const rel = "index.html.ejs"
    const expected = join(
      import.meta.dirname,
      "..",
      "profiles",
      "tsVueProfile",
      "templates",
      rel,
    )
    expect(getSourcePath("tsVueProfile", "templates", rel)).toBe(expected)
  })

  it("getSourcePath rejects a profile name that is not a single path segment", () => {
    expect(() => getSourcePath("../utils", "templates", "x")).toThrow(
      expect.objectContaining({ code: "PATH_TRAVERSAL" }),
    )
  })

  it("getTargetPath resolves inside the working directory", () => {
    const rel = "__test_output__/out.txt"
    expect(getTargetPath(rel)).toBe(join(process.cwd(), rel))
  })

  it("allows traversal that stays inside the base directory", () => {
    expect(getTargetPath("a/../b")).toBe(join(process.cwd(), "b"))
  })

  it("rejects relative paths that leave the base directory", () => {
    expect(() => getTargetPath("../outside")).toThrow(
      expect.objectContaining({ code: "PATH_TRAVERSAL" }),
    )
    expect(() =>
      getSourcePath("baseProfile", "templates", "../../../../etc/passwd"),
    ).toThrow(expect.objectContaining({ code: "PATH_TRAVERSAL" }))
  })

  it("rejects absolute paths", () => {
    expect(() => getTargetPath("/etc/passwd")).toThrow(
      expect.objectContaining({ code: "PATH_TRAVERSAL" }),
    )
    expect(() =>
      getSourcePath("baseProfile", "templates", "/etc/passwd"),
    ).toThrow(expect.objectContaining({ code: "PATH_TRAVERSAL" }))
  })
})
