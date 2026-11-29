import { mkdir, rm, stat, writeFile } from "node:fs/promises"
import { join } from "path"
import { log } from "@clack/prompts"
import { describe, it, expect, afterEach, vi } from "vitest"
import { create } from "./index.js"

const base = "__test_output__/utils_dir"
const abs = (rel: string) => join(process.cwd(), base, rel)

describe("dir.create", () => {
  afterEach(async () => {
    vi.restoreAllMocks()
    await rm(abs(""), { force: true, recursive: true })
  })

  it("creates nested directories with recursive: true", async () => {
    await create(`${base}/a/b/c`, { recursive: true })
    expect((await stat(abs("a/b/c"))).isDirectory()).toBe(true)
  })

  it("creates a single directory when the parent exists", async () => {
    await mkdir(abs(""), { recursive: true })
    await create(`${base}/child`)
    expect((await stat(abs("child"))).isDirectory()).toBe(true)
  })

  it("throws ENOENT when the parent is missing and recursive is false", async () => {
    await expect(create(`${base}/a/b`)).rejects.toMatchObject({
      code: "ENOENT",
    })
  })

  it("logs an info and does nothing when the directory already exists", async () => {
    await mkdir(abs("existing"), { recursive: true })
    const infoSpy = vi.spyOn(log, "info")

    await expect(create(`${base}/existing`)).resolves.toBeUndefined()

    expect(infoSpy).toHaveBeenCalledOnce()
    expect((await stat(abs("existing"))).isDirectory()).toBe(true)
  })

  it("throws IO_ERROR when the path exists as a file", async () => {
    await mkdir(abs(""), { recursive: true })
    await writeFile(abs("file"), "content")
    await expect(
      create(`${base}/file`, { recursive: true }),
    ).rejects.toMatchObject({
      code: "IO_ERROR",
    })
  })

  it("rejects paths that leave the working directory", async () => {
    await expect(
      create("../outside", { recursive: true }),
    ).rejects.toMatchObject({
      code: "PATH_TRAVERSAL",
    })
  })
})
