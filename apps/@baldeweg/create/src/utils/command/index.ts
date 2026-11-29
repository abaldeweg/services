import { spawn } from "node:child_process"
import { stat } from "node:fs/promises"
import { log } from "@clack/prompts"
import { UtilError } from "../shared/errors.js"
import { getTargetPath } from "../shared/paths.js"

const TIMEOUT_MS = 120_000

/**
 * Runs a command in the given working directory (default `.`).
 */
export const run = async (
  command: string,
  args: string[] = [],
  workingDir = ".",
): Promise<void> => {
  const cwd = getTargetPath(workingDir)

  await stat(cwd).catch((err: unknown) => {
    const code =
      (err as NodeJS.ErrnoException | null)?.code === "ENOENT"
        ? "ENOENT"
        : "IO_ERROR"
    throw new UtilError(code, `Working directory not accessible: ${cwd}`, {
      cause: err,
    })
  })

  return new Promise((resolvePromise, reject) => {
    const proc = spawn(command, args, {
      cwd,
      shell: false,
      stdio: ["ignore", "pipe", "pipe"],
    })

    let stdout = ""
    let stderr = ""
    let settled = false

    const timer = setTimeout(() => {
      proc.kill()
      settle(() =>
        reject(
          new UtilError(
            "COMMAND_TIMEOUT",
            `Command "${command}" timed out after ${TIMEOUT_MS / 1000} seconds`,
          ),
        ),
      )
    }, TIMEOUT_MS)

    const settle = (action: () => void): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      action()
    }

    proc.stdout?.on("data", (chunk: Buffer | string) => {
      stdout += String(chunk)
    })

    proc.stderr?.on("data", (chunk: Buffer | string) => {
      stderr += String(chunk)
    })

    proc.on("error", (err: NodeJS.ErrnoException) => {
      if (stderr) log.error(stderr.trim())
      settle(() =>
        reject(
          err.code === "ENOENT"
            ? new UtilError(
                "COMMAND_NOT_FOUND",
                `Command not found: "${command}"`,
                { cause: err },
              )
            : new UtilError(
                "IO_ERROR",
                `Failed to start command "${command}": ${err.message}`,
                { cause: err },
              ),
        ),
      )
    })

    proc.on("close", (code: number | null) => {
      if (stdout) log.info(stdout.trim())
      if (stderr) log.error(stderr.trim())
      settle(() => {
        if (code === 0) {
          resolvePromise()
        } else {
          reject(
            new UtilError(
              "COMMAND_FAILED",
              `Command "${command}" failed with exit code ${code}`,
            ),
          )
        }
      })
    })
  })
}
