import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { join } from "path"
import { log } from "@clack/prompts"
import { describe, it, expect, afterEach, vi } from "vitest"
import { render } from "./template.js"

const base = "__test_output__/utils_template"
const abs = (rel: string) => join(process.cwd(), base, rel)

describe("template.render", () => {
  afterEach(async () => {
    vi.restoreAllMocks()
    await rm(abs(""), { force: true, recursive: true })
  })

  it("renders a template from the templates directory of the profile with variables", async () => {
    await mkdir(abs(""), { recursive: true })

    await render("tsVueProfile", "index.html.ejs", `${base}/out.html`, {
      name: "app",
      color: "#d31e27",
      description: "UNIQUE-DESCRIPTION",
    })

    const output = await readFile(abs("out.html"), "utf-8")
    expect(output).toContain("UNIQUE-DESCRIPTION")
    expect(output).toContain("<title>app</title>")
  })

  it("does not overwrite an existing target and logs an info", async () => {
    await mkdir(abs(""), { recursive: true })
    await writeFile(abs("out.txt"), "original")
    const infoSpy = vi.spyOn(log, "info")

    await render("tsVueProfile", "npmrc.ejs", `${base}/out.txt`, {})

    expect(await readFile(abs("out.txt"), "utf-8")).toBe("original")
    expect(infoSpy).toHaveBeenCalledOnce()
  })

  it("throws ENOENT when the template does not exist", async () => {
    await mkdir(abs(""), { recursive: true })
    await expect(
      render("tsVueProfile", "missing.ejs", `${base}/out.txt`),
    ).rejects.toMatchObject({ code: "ENOENT" })
  })

  it("throws ENOENT when the file exists only in the files directory of the profile", async () => {
    await mkdir(abs(""), { recursive: true })
    await expect(
      render("tsVueProfile", "DefaultLayout.vue", `${base}/out.txt`),
    ).rejects.toMatchObject({ code: "ENOENT" })
  })

  it("throws TEMPLATE_RENDER when a variable is missing", async () => {
    await mkdir(abs(""), { recursive: true })
    await expect(
      render("tsVueProfile", "index.html.ejs", `${base}/out.txt`),
    ).rejects.toMatchObject({ code: "TEMPLATE_RENDER" })
  })

  it("throws ENOENT when the target directory is missing", async () => {
    await expect(
      render("tsVueProfile", "npmrc.ejs", `${base}/missing/out.txt`),
    ).rejects.toMatchObject({ code: "ENOENT" })
  })

  it("rejects targets that leave the working directory", async () => {
    await expect(
      render("tsVueProfile", "npmrc.ejs", "../outside.txt"),
    ).rejects.toMatchObject({ code: "PATH_TRAVERSAL" })
  })

  it("rejects templates that leave the templates directory", async () => {
    await expect(
      render("tsVueProfile", "../../../../etc/passwd", `${base}/out.txt`),
    ).rejects.toMatchObject({ code: "PATH_TRAVERSAL" })
  })
})
