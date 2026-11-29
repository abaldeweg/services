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
 * Get the absolute path to a source file in `templates/`.
 */
export const getSourcePath = (path: string): string => {
  const currentDir = dirname(fileURLToPath(import.meta.url))
  const templatesDir = join(currentDir, "..", "..", "..", "templates")
  return resolveWithin(templatesDir, path)
}

/**
 * Get the absolute path to a target file in the working directory.
 */
export const getTargetPath = (path: string): string =>
  resolveWithin(process.cwd(), path)
