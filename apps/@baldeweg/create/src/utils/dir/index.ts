import { mkdir, stat } from "node:fs/promises"
import type { Stats } from "node:fs"
import { log } from "@clack/prompts"
import { UtilError } from "../shared/errors.js"
import { getTargetPath } from "../shared/paths.js"

/**
 * Creates a directory at the given path.
 */
export const create = async (
  dir: string,
  opts: { recursive?: boolean } = {},
): Promise<void> => {
  const target = getTargetPath(dir)
  const recursive = opts.recursive ?? false

  const stats: Stats | null = await stat(target).catch((err: unknown) => {
    if ((err as NodeJS.ErrnoException | null)?.code === "ENOENT") return null
    throw new UtilError("IO_ERROR", `Failed to inspect ${target}`, {
      cause: err,
    })
  })

  if (stats) {
    if (stats.isDirectory()) {
      log.info(`Directory ${target} already exists. Skipping creation.`)
      return
    }
    throw new UtilError(
      "IO_ERROR",
      `Path exists and is not a directory: ${target}`,
    )
  }

  try {
    await mkdir(target, { recursive })
  } catch (err) {
    const code =
      (err as NodeJS.ErrnoException | null)?.code === "ENOENT"
        ? "ENOENT"
        : "IO_ERROR"
    throw new UtilError(code, `Failed to create directory ${target}`, {
      cause: err,
    })
  }
}
