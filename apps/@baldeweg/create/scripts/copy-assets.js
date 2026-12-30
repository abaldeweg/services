import { cp, readdir, rm, stat } from "node:fs/promises"
import { join } from "node:path"

const srcRoot = join("src", "profiles")
const distRoot = join("dist", "src", "profiles")
const kinds = ["files", "templates"]

const isDirectory = async (path) =>
  (await stat(path).catch(() => null))?.isDirectory() ?? false

for (const entry of await readdir(srcRoot, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue

  for (const kind of kinds) {
    const from = join(srcRoot, entry.name, kind)
    if (!(await isDirectory(from))) continue

    const to = join(distRoot, entry.name, kind)
    await rm(to, { recursive: true, force: true })
    await cp(from, to, { recursive: true })
  }
}
