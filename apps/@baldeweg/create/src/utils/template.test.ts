import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { join } from "path"
import { log } from "@clack/prompts"
import { describe, it, expect, afterEach, vi } from "vitest"
import { render } from "./template.js"

const templatesSubDir = "__test_utils_template__"
const templatesDir = join(
  import.meta.dirname,
  "..",
  "..",
  "templates",
  templatesSubDir,
)
const base = "__test_output__/utils_template"
const abs = (rel: string) => join(process.cwd(), base, rel)

describe("template.render", () => {
  afterEach(async () => {
    vi.restoreAllMocks()
    await rm(abs(""), { force: true, recursive: true })
    await rm(templatesDir, { force: true, recursive: true })
  })

  it("renders the template with variables into the target", async () => {
    await mkdir(templatesDir, { recursive: true })
    await writeFile(join(templatesDir, "test.ejs"), "Var: <%= name %>")
    await mkdir(abs(""), { recursive: true })

    await render(`${templatesSubDir}/test.ejs`, `${base}/out.txt`, {
      name: "test",
    })

    expect(await readFile(abs("out.txt"), "utf-8")).toBe("Var: test")
  })

  it("does not overwrite an existing target and logs an info", async () => {
    await mkdir(templatesDir, { recursive: true })
    await writeFile(join(templatesDir, "test.ejs"), "Test")
    await mkdir(abs(""), { recursive: true })
    await writeFile(abs("out.txt"), "original")
    const infoSpy = vi.spyOn(log, "info")

    await render(`${templatesSubDir}/test.ejs`, `${base}/out.txt`, {})

    expect(await readFile(abs("out.txt"), "utf-8")).toBe("original")
    expect(infoSpy).toHaveBeenCalledOnce()
  })

  it("throws ENOENT when the template does not exist", async () => {
    await mkdir(abs(""), { recursive: true })
    await expect(
      render("__missing__/none.ejs", `${base}/out.txt`),
    ).rejects.toMatchObject({
      code: "ENOENT",
    })
  })

  it("throws TEMPLATE_RENDER when a variable is missing", async () => {
    await mkdir(templatesDir, { recursive: true })
    await writeFile(join(templatesDir, "test.ejs"), "Var: <%= name %>")
    await mkdir(abs(""), { recursive: true })

    await expect(
      render(`${templatesSubDir}/test.ejs`, `${base}/out.txt`),
    ).rejects.toMatchObject({
      code: "TEMPLATE_RENDER",
    })
  })

  it("throws ENOENT when the target directory is missing", async () => {
    await mkdir(templatesDir, { recursive: true })
    await writeFile(join(templatesDir, "test.ejs"), "Test")

    await expect(
      render(`${templatesSubDir}/test.ejs`, `${base}/missing/out.txt`),
    ).rejects.toMatchObject({ code: "ENOENT" })
  })

  it("rejects targets that leave the working directory", async () => {
    await mkdir(templatesDir, { recursive: true })
    await writeFile(join(templatesDir, "test.ejs"), "Test")

    await expect(
      render(`${templatesSubDir}/test.ejs`, "../outside.txt"),
    ).rejects.toMatchObject({ code: "PATH_TRAVERSAL" })
  })

  it("rejects templates that leave the templates directory", async () => {
    await expect(
      render("../../../../etc/passwd", `${base}/out.txt`),
    ).rejects.toMatchObject({
      code: "PATH_TRAVERSAL",
    })
  })
})
