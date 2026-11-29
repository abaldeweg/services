import { readdir } from "node:fs/promises"
import type { Dirent } from "node:fs"
import { join } from "path"
import { UtilError } from "../shared/errors.js"
import { getTargetPath } from "../shared/paths.js"

const PRIMARY_DIRS = ["apps", "packages"] as const
const PACKAGE_DIR_PATTERN = /^packages-.+$/

/**
 * Lists all package directories in the root directory.
 */
export const dirs = async (rootDir: string): Promise<string[]> => {
  const base = getTargetPath(rootDir)

  let entries: Dirent[]
  try {
    entries = await readdir(base, { withFileTypes: true })
  } catch (err) {
    if ((err as NodeJS.ErrnoException | null)?.code === "ENOENT") return []
    throw new UtilError("IO_ERROR", `Failed to list directories in ${base}`, {
      cause: err,
    })
  }

  const directories = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)

  const primary = PRIMARY_DIRS.filter((name) => directories.includes(name))
  const others = directories
    .filter((name) => PACKAGE_DIR_PATTERN.test(name))
    .sort()

  return [...primary, ...others]
}

/**
 * Checks whether a package with the given name exists in any package directory.
 */
export const exists = async (
  rootDir: string,
  packageName: string,
): Promise<boolean> => {
  if (packageName.length === 0 || /[\\/]/.test(packageName)) {
    throw new UtilError(
      "INVALID_INPUT",
      `Invalid package name: "${packageName}"`,
    )
  }

  const base = getTargetPath(rootDir)

  for (const dir of await dirs(rootDir)) {
    let entries: Dirent[]
    try {
      entries = await readdir(join(base, dir), { withFileTypes: true })
    } catch (err) {
      if ((err as NodeJS.ErrnoException | null)?.code === "ENOENT") continue
      throw new UtilError("IO_ERROR", `Failed to list ${join(base, dir)}`, {
        cause: err,
      })
    }

    if (entries.some((e) => e.isDirectory() && e.name === packageName)) {
      return true
    }
  }

  return false
}
