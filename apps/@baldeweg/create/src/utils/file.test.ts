import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { join } from "path"
import { log } from "@clack/prompts"
import { describe, it, expect, afterEach, vi } from "vitest"
import { copy, create, read } from "./file.js"

const base = "__test_output__/utils_file"
const templatesSubDir = "__test_utils_file__"
const templatesDir = join(
  import.meta.dirname,
  "..",
  "..",
  "templates",
  templatesSubDir,
)
const abs = (rel: string) => join(process.cwd(), base, rel)

describe("file", () => {
  afterEach(async () => {
    vi.restoreAllMocks()
    await rm(abs(""), { force: true, recursive: true })
    await rm(templatesDir, { force: true, recursive: true })
  })

  describe("read", () => {
    it("returns the file content", async () => {
      await mkdir(abs(""), { recursive: true })
      await writeFile(abs("note.txt"), "test")
      expect(await read(base, "note.txt")).toBe("test")
    })

    it("throws ENOENT when the file does not exist", async () => {
      await expect(read(base, "missing.txt")).rejects.toMatchObject({
        code: "ENOENT",
      })
    })

    it("rejects paths that leave the working directory", async () => {
      await expect(read("../..", "etc/passwd")).rejects.toMatchObject({
        code: "PATH_TRAVERSAL",
      })
    })
  })

  describe("create", () => {
    it("creates a file in an existing directory", async () => {
      await mkdir(abs(""), { recursive: true })
      await create(base, "new.txt", "content")
      expect(await readFile(abs("new.txt"), "utf-8")).toBe("content")
    })

    it("throws ENOENT when the target directory is missing", async () => {
      await expect(
        create(`${base}/missing`, "f.txt", "x"),
      ).rejects.toMatchObject({
        code: "ENOENT",
      })
    })

    it("does not overwrite an existing file and logs an info", async () => {
      await mkdir(abs(""), { recursive: true })
      await writeFile(abs("keep.txt"), "original")
      const infoSpy = vi.spyOn(log, "info")

      await create(base, "keep.txt", "new")

      expect(await readFile(abs("keep.txt"), "utf-8")).toBe("original")
      expect(infoSpy).toHaveBeenCalledOnce()
    })

    it("overwrites an existing file when overwrite is true", async () => {
      await mkdir(abs(""), { recursive: true })
      await writeFile(abs("replace.txt"), "original")

      await create(base, "replace.txt", "new", { overwrite: true })

      expect(await readFile(abs("replace.txt"), "utf-8")).toBe("new")
    })

    it("throws INVALID_INPUT for a name with a path separator", async () => {
      await expect(
        create(base, "sub/file.txt", "content"),
      ).rejects.toMatchObject({
        code: "INVALID_INPUT",
      })
    })

    it("throws INVALID_INPUT for empty, '.' and '..' names", async () => {
      await expect(create(base, "", "content")).rejects.toMatchObject({
        code: "INVALID_INPUT",
      })
      await expect(create(base, ".", "content")).rejects.toMatchObject({
        code: "INVALID_INPUT",
      })
      await expect(create(base, "..", "content")).rejects.toMatchObject({
        code: "INVALID_INPUT",
      })
    })

    it("rejects directories that leave the working directory", async () => {
      await expect(create("../..", "f.txt", "x")).rejects.toMatchObject({
        code: "PATH_TRAVERSAL",
      })
    })
  })

  describe("copy", () => {
    it("copies a file from templates to the target", async () => {
      await mkdir(templatesDir, { recursive: true })
      await writeFile(join(templatesDir, "source.txt"), "copy")

      await mkdir(abs(""), { recursive: true })
      await copy(`${templatesSubDir}/source.txt`, `${base}/target.txt`)

      expect(await readFile(abs("target.txt"), "utf-8")).toBe("copy")
    })

    it("does not overwrite an existing target and logs an info", async () => {
      await mkdir(templatesDir, { recursive: true })
      await writeFile(join(templatesDir, "source.txt"), "new")

      await mkdir(abs(""), { recursive: true })
      await writeFile(abs("target.txt"), "original")
      const infoSpy = vi.spyOn(log, "info")

      await copy(`${templatesSubDir}/source.txt`, `${base}/target.txt`)

      expect(await readFile(abs("target.txt"), "utf-8")).toBe("original")
      expect(infoSpy).toHaveBeenCalledOnce()
    })

    it("throws ENOENT when the source is missing", async () => {
      await mkdir(abs(""), { recursive: true })
      await expect(
        copy("__missing__/source.txt", `${base}/t.txt`),
      ).rejects.toMatchObject({
        code: "ENOENT",
      })
    })

    it("throws ENOENT when the target directory is missing", async () => {
      await mkdir(templatesDir, { recursive: true })
      await writeFile(join(templatesDir, "source.txt"), "content")
      await expect(
        copy(`${templatesSubDir}/source.txt`, `${base}/missing/t.txt`),
      ).rejects.toMatchObject({ code: "ENOENT" })
    })
  })
})
