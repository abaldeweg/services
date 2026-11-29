import { join } from "path"
import { describe, it, expect } from "vitest"
import { getSourcePath, getTargetPath } from "./paths.js"

describe("shared/paths", () => {
  it("getSourcePath resolves inside templates", () => {
    const rel = "base/file.txt"
    const expected = join(__dirname, "..", "..", "..", "templates", rel)
    expect(getSourcePath(rel)).toBe(expected)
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
    expect(() => getSourcePath("../../../../etc/passwd")).toThrow(
      expect.objectContaining({ code: "PATH_TRAVERSAL" }),
    )
  })

  it("rejects absolute paths", () => {
    expect(() => getTargetPath("/etc/passwd")).toThrow(
      expect.objectContaining({ code: "PATH_TRAVERSAL" }),
    )
    expect(() => getSourcePath("/etc/passwd")).toThrow(
      expect.objectContaining({ code: "PATH_TRAVERSAL" }),
    )
  })
})
