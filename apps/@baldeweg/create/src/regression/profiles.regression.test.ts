import { createHash } from "node:crypto"
import { mkdtemp, readdir, readFile, rm, stat } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, relative } from "node:path"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { getProfile } from "../profiles/index.js"

vi.mock("../utils/command.js", () => ({
  run: vi.fn(async () => {}),
}))

type Entry =
  | { path: string; type: "dir" }
  | { path: string; type: "file"; size: number; sha256: string }

const walk = async (root: string, dir = root): Promise<Entry[]> => {
  const entries: Entry[] = []
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const abs = join(dir, item.name)
    const path = relative(root, abs).split("\\").join("/")
    if (item.isDirectory()) {
      entries.push({ path, type: "dir" }, ...(await walk(root, abs)))
    } else {
      const content = await readFile(abs)
      entries.push({
        path,
        type: "file",
        size: (await stat(abs)).size,
        sha256: createHash("sha256").update(content).digest("hex"),
      })
    }
  }
  return entries.sort((a, b) => a.path.localeCompare(b.path))
}

const fixedOptions: Record<string, Record<string, string>> = {
  baseProfile: {
    name: "My Project",
    description: "Description",
    license: "MIT",
  },
  goModuleProfile: {
    name: "go_module",
    importPath: "github.com/abaldeweg/services/apps/go_module",
    pkgDir: "apps",
  },
  tsLibProfile: {
    name: "ts_library",
    repo: "https://github.com/abaldeweg/services.git",
    pkgDir: "packages",
  },
  tsVueProfile: {
    name: "ts_vue",
    shortName: "ts_vue",
    description: "Description",
    color: "#d31e27",
    license: "MIT",
    repo: "https://github.com/abaldeweg/services.git",
  },
}

describe("profile generator output", () => {
  let originalCwd: string
  let workDir: string

  beforeEach(async () => {
    originalCwd = process.cwd()
    workDir = await mkdtemp(join(tmpdir(), "create-regression-"))
    process.chdir(workDir)
  })

  afterEach(async () => {
    process.chdir(originalCwd)
    await rm(workDir, { force: true, recursive: true })
  })

  for (const [id, options] of Object.entries(fixedOptions)) {
    it(`generates an identical tree for ${id}`, async () => {
      const profile = getProfile(id)
      expect(profile).toBeDefined()
      await profile!.run(options)
      expect(await walk(workDir)).toMatchSnapshot()
    })
  }
})
