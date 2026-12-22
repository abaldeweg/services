import { join } from "path"
import { describe, it, expect } from "vitest"
import { getSourcePath, getTargetPath } from "./paths.js"

describe("shared/paths", () => {
  it("getSourcePath resolves a path inside the templates directory of a profile", () => {
    expect(getSourcePath("tsVueProfile", "templates", "index.html.ejs")).toBe(
      join(
        import.meta.dirname,
        "..",
        "profiles",
        "tsVueProfile",
        "templates",
        "index.html.ejs",
      ),
    )
  })

  it("getSourcePath resolves a path inside the files directory of a profile", () => {
    expect(getSourcePath("tsVueProfile", "files", "favicon.ico")).toBe(
      join(
        import.meta.dirname,
        "..",
        "profiles",
        "tsVueProfile",
        "files",
        "favicon.ico",
      ),
    )
  })

  it("getSourcePath rejects a profile that is empty, absolute, contains a separator, or is '.' or '..'", () => {
    for (const profile of ["", "/etc", "a/b", "a\\b", ".", ".."]) {
      expect(() => getSourcePath(profile, "files", "x")).toThrow(
        expect.objectContaining({
          code: profile === "" ? "INVALID_INPUT" : "PATH_TRAVERSAL",
        }),
      )
    }
  })

  it("getSourcePath rejects a path that leaves the kind directory of the profile", () => {
    expect(() =>
      getSourcePath(
        "tsVueProfile",
        "templates",
        "../../baseProfile/templates/x",
      ),
    ).toThrow(expect.objectContaining({ code: "PATH_TRAVERSAL" }))
    expect(() =>
      getSourcePath("tsVueProfile", "templates", "../files/favicon.ico"),
    ).toThrow(expect.objectContaining({ code: "PATH_TRAVERSAL" }))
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
      getSourcePath("tsVueProfile", "files", "../../../../etc/passwd"),
    ).toThrow(expect.objectContaining({ code: "PATH_TRAVERSAL" }))
  })

  it("rejects absolute paths", () => {
    expect(() => getTargetPath("/etc/passwd")).toThrow(
      expect.objectContaining({ code: "PATH_TRAVERSAL" }),
    )
    expect(() => getSourcePath("tsVueProfile", "files", "/etc/passwd")).toThrow(
      expect.objectContaining({ code: "PATH_TRAVERSAL" }),
    )
  })
})
