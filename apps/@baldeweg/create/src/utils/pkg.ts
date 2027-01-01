import { readdir, stat } from "node:fs/promises"
import type { Dirent } from "node:fs"
import { isAbsolute, join } from "path"
import { UtilError } from "./errors.js"
import { getTargetPath } from "./paths.js"

const PRIMARY_DIRS = ["apps", "packages"] as const
const PACKAGE_DIR_PATTERN = /^packages-.+$/

/**
 * Lists all package directories in the root directory.
 */
const PATH_SEPARATOR_PATTERN = /[\\/]/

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
  if (packageName.length === 0) {
    throw new UtilError("INVALID_INPUT", "Package name must not be empty")
  }

  if (
    isAbsolute(packageName) ||
    packageName.split(PATH_SEPARATOR_PATTERN).includes("..")
  ) {
    throw new UtilError(
      "PATH_TRAVERSAL",
      `Package name leaves the package directory: "${packageName}"`,
    )
  }

  for (const dir of await dirs(rootDir)) {
    const target = getTargetPath(join(rootDir, dir, packageName))
    try {
      const stats = await stat(target)
      if (stats.isDirectory()) return true
    } catch (err) {
      const code = (err as NodeJS.ErrnoException | null)?.code
      if (code === "ENOENT" || code === "ENOTDIR") continue
      throw new UtilError("IO_ERROR", `Failed to inspect ${target}`, {
        cause: err,
      })
    }
  }

  return false
}
