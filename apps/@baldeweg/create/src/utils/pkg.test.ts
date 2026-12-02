import { mkdir, rm, writeFile } from "node:fs/promises"
import { join } from "path"
import { describe, it, expect, beforeEach, afterEach } from "vitest"
import { dirs, exists } from "./pkg.js"

const base = "__test_output__/utils_pkg"
const abs = (rel: string) => join(process.cwd(), base, rel)

describe("pkg", () => {
  beforeEach(async () => {
    await rm(abs(""), { force: true, recursive: true })
    await mkdir(abs(""), { recursive: true })
  })

  afterEach(async () => {
    await rm(abs(""), { force: true, recursive: true })
  })

  describe("dirs", () => {
    it("returns apps and packages first, then packages-* sorted", async () => {
      for (const d of [
        "packages-private",
        "apps",
        "packages-experimental",
        "packages",
      ]) {
        await mkdir(abs(d), { recursive: true })
      }
      await writeFile(abs("packages-file"), "not a dir")

      expect(await dirs(base)).toEqual([
        "apps",
        "packages",
        "packages-experimental",
        "packages-private",
      ])
    })

    it("only returns directories that exist", async () => {
      await mkdir(abs("packages-private"), { recursive: true })
      expect(await dirs(base)).toEqual(["packages-private"])
    })

    it("returns an empty list when no packages are found", async () => {
      expect(await dirs(base)).toEqual([])
    })

    it("returns an empty list when the root directory is missing", async () => {
      expect(await dirs("__this_dir_does_not_exist__")).toEqual([])
    })

    it("rejects paths that leave the working directory", async () => {
      await expect(dirs("../..")).rejects.toMatchObject({
        code: "PATH_TRAVERSAL",
      })
    })
  })

  describe("exists", () => {
    it("returns true when the package exists in packages", async () => {
      await mkdir(abs("packages/pkg-a"), { recursive: true })
      expect(await exists(base, "pkg-a")).toBe(true)
    })

    it("returns true when the package exists in packages-*", async () => {
      await mkdir(abs("packages-private/pkg-b"), { recursive: true })
      expect(await exists(base, "pkg-b")).toBe(true)
    })

    it("returns false when the package does not exist", async () => {
      await mkdir(abs("packages/pkg-a"), { recursive: true })
      expect(await exists(base, "pkg-missing")).toBe(false)
    })

    it("ignores files with the package name", async () => {
      await mkdir(abs("packages"), { recursive: true })
      await writeFile(abs("packages/pkg-file"), "x")
      expect(await exists(base, "pkg-file")).toBe(false)
    })

    it("throws INVALID_INPUT for an empty name", async () => {
      await expect(exists(base, "")).rejects.toMatchObject({
        code: "INVALID_INPUT",
      })
    })

    it("returns true for a scoped package", async () => {
      await mkdir(abs("packages/@scope/pkg-scoped"), { recursive: true })
      expect(await exists(base, "@scope/pkg-scoped")).toBe(true)
    })

    it("returns false for a scoped package that does not exist", async () => {
      await mkdir(abs("packages/@scope"), { recursive: true })
      expect(await exists(base, "@scope/pkg-missing")).toBe(false)
    })

    it("throws PATH_TRAVERSAL for names that leave the package directory", async () => {
      await expect(exists(base, "../outside")).rejects.toMatchObject({
        code: "PATH_TRAVERSAL",
      })
      await expect(exists(base, "/etc")).rejects.toMatchObject({
        code: "PATH_TRAVERSAL",
      })
    })
  })
})
