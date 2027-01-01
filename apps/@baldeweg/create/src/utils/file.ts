import { constants } from "node:fs"
import {
  access,
  copyFile as copyFileAsync,
  readFile,
  writeFile,
} from "node:fs/promises"
import { join } from "path"
import { UtilError } from "./errors.js"
import { getSourcePath, getTargetPath } from "./paths.js"

/**
 * Checks whether a file exists in `dir`.
 */
const PATH_SEPARATOR_PATTERN = /[\\/]/

export const exists = async (dir: string, name: string): Promise<boolean> => {
  try {
    await access(getTargetPath(join(dir, name)))
    return true
  } catch {
    return false
  }
}

/**
 * Reads the content of a file.
 */
export const read = async (dir: string, name: string): Promise<string> => {
  const target = getTargetPath(join(dir, name))
  try {
    return await readFile(target, "utf8")
  } catch (err) {
    const code =
      (err as NodeJS.ErrnoException | null)?.code === "ENOENT"
        ? "ENOENT"
        : "IO_ERROR"
    throw new UtilError(code, `Failed to read file ${target}`, {
      cause: err,
    })
  }
}

/**
 * Creates a file in `dir` with the given name and content.
 */
export const create = async (
  dir: string,
  name: string,
  content: string,
  opts: { overwrite?: boolean } = {},
): Promise<void> => {
  if (
    name.length === 0 ||
    name === "." ||
    name === ".." ||
    PATH_SEPARATOR_PATTERN.test(name)
  ) {
    throw new UtilError("INVALID_INPUT", `Invalid file name: "${name}"`)
  }

  const target = getTargetPath(join(dir, name))
  const flag = opts.overwrite === true ? "w" : "wx"

  try {
    await writeFile(target, content, { encoding: "utf8", flag })
  } catch (err) {
    if ((err as NodeJS.ErrnoException | null)?.code === "EEXIST") {
      throw new UtilError("EXISTS", `File ${target} already exists`, {
        cause: err,
      })
    }
    const code =
      (err as NodeJS.ErrnoException | null)?.code === "ENOENT"
        ? "ENOENT"
        : "IO_ERROR"
    throw new UtilError(code, `Failed to create file ${target}`, {
      cause: err,
    })
  }
}

/**
 * Copies a file from the `files/` directory of `profile` to the target path. Useful for binaries and images.
 */
export const copy = async (
  profile: string,
  source: string,
  target: string,
): Promise<void> => {
  const absSource = getSourcePath(profile, "files", source)
  const absTarget = getTargetPath(target)

  try {
    await copyFileAsync(absSource, absTarget, constants.COPYFILE_EXCL)
  } catch (err) {
    if ((err as NodeJS.ErrnoException | null)?.code === "EEXIST") {
      throw new UtilError("EXISTS", `File ${absTarget} already exists`, {
        cause: err,
      })
    }
    const code =
      (err as NodeJS.ErrnoException | null)?.code === "ENOENT"
        ? "ENOENT"
        : "IO_ERROR"
    throw new UtilError(code, `Failed to copy ${absSource} to ${absTarget}`, {
      cause: err,
    })
  }
}
