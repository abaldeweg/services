import { dirname, isAbsolute, join, relative, resolve, sep } from "path"
import { fileURLToPath } from "url"
import { UtilError } from "./errors.js"

/**
 * Resolves `path` against `baseDir` and ensures the result stays inside it.
 */
const resolveWithin = (baseDir: string, path: string): string => {
  if (isAbsolute(path)) {
    throw new UtilError(
      "PATH_TRAVERSAL",
      `Absolute paths are not allowed: "${path}"`,
    )
  }

  const base = resolve(baseDir)
  const absolute = resolve(base, path)
  const rel = relative(base, absolute)

  if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
    throw new UtilError(
      "PATH_TRAVERSAL",
      `Path leaves the base directory: "${path}"`,
    )
  }

  return absolute
}

/**
 * Ensures a profile name is a single path segment.
 */
const assertProfileSegment = (profile: string): void => {
  if (profile.length === 0) {
    throw new UtilError("INVALID_INPUT", "Profile name must not be empty")
  }
  if (
    isAbsolute(profile) ||
    PATH_SEPARATOR_PATTERN.test(profile) ||
    profile === "." ||
    profile === ".."
  ) {
    throw new UtilError("PATH_TRAVERSAL", `Invalid profile name: "${profile}"`)
  }
}

/**
 * Get the absolute path to a source file in `profiles/<profile>/<kind>/`.
 */
const PATH_SEPARATOR_PATTERN = /[\\/]/

export const getSourcePath = (
  profile: string,
  kind: "files" | "templates",
  path: string,
): string => {
  assertProfileSegment(profile)
  const currentDir = dirname(fileURLToPath(import.meta.url))
  const profilesDir = join(currentDir, "..", "profiles")
  return resolveWithin(join(profilesDir, profile, kind), path)
}

/**
 * Get the absolute path to a target file in the working directory.
 */
export const getTargetPath = (path: string): string =>
  resolveWithin(process.cwd(), path)
