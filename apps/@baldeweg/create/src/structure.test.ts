import { execFile } from "node:child_process"
import { access, readdir, rm } from "node:fs/promises"
import { join, relative } from "node:path"
import { promisify } from "node:util"
import { describe, it, expect } from "vitest"

const pkgRoot = join(import.meta.dirname, "..")
const profilesDir = join(pkgRoot, "src", "profiles")
const distProfilesDir = join(pkgRoot, "dist", "src", "profiles")
const execFileAsync = promisify(execFile)

const listFiles = async (dir: string): Promise<string[]> => {
  const files: string[] = []
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const abs = join(dir, item.name)
    if (item.isDirectory()) {
      files.push(...(await listFiles(abs)))
    } else {
      files.push(abs)
    }
  }
  return files
}

const exists = (path: string) =>
  access(path).then(
    () => true,
    () => false,
  )

const profileKindDirs = async (root: string, kind: string) => {
  const result: string[] = []
  for (const profile of await readdir(root, { withFileTypes: true })) {
    if (!profile.isDirectory()) continue
    const dir = join(root, profile.name, kind)
    if (await exists(dir)) result.push(dir)
  }
  return result
}

describe("profile directory structure", () => {
  it("contains only .ejs files in templates directories", async () => {
    for (const dir of await profileKindDirs(profilesDir, "templates")) {
      for (const file of await listFiles(dir)) {
        expect(file.endsWith(".ejs"), relative(pkgRoot, file)).toBe(true)
      }
    }
  })

  it("contains no .ejs files in files directories", async () => {
    for (const dir of await profileKindDirs(profilesDir, "files")) {
      for (const file of await listFiles(dir)) {
        expect(file.endsWith(".ejs"), relative(pkgRoot, file)).toBe(false)
      }
    }
  })

  it("has no empty files or templates directories", async () => {
    for (const kind of ["files", "templates"]) {
      for (const dir of await profileKindDirs(profilesDir, kind)) {
        expect(await listFiles(dir), relative(pkgRoot, dir)).not.toEqual([])
      }
    }
  })

  it("has no templates directory at the package root", async () => {
    expect(await exists(join(pkgRoot, "templates"))).toBe(false)
  })
})

describe("copy-assets script", () => {
  it("copies files and templates to dist and is idempotent", async () => {
    await rm(join(pkgRoot, "dist"), { recursive: true, force: true })

    for (let run = 0; run < 2; run++) {
      await execFileAsync(process.execPath, ["scripts/copy-assets.js"], {
        cwd: pkgRoot,
      })
    }

    expect(
      await exists(
        join(distProfilesDir, "tsVueProfile", "templates", "index.html.ejs"),
      ),
    ).toBe(true)
    expect(
      await exists(
        join(distProfilesDir, "tsVueProfile", "files", "favicon.ico"),
      ),
    ).toBe(true)
    expect(
      await exists(
        join(distProfilesDir, "tsVueProfile", "templates", "templates"),
      ),
    ).toBe(false)
    expect(
      await exists(join(distProfilesDir, "tsVueProfile", "files", "files")),
    ).toBe(false)
    expect(await exists(join(distProfilesDir, "baseProfile", "files"))).toBe(
      false,
    )
  })
})
