import { readFile, writeFile } from "node:fs/promises"
import { log } from "@clack/prompts"
import ejs from "ejs"
import { UtilError } from "./errors.js"
import { getSourcePath, getTargetPath } from "./paths.js"

/**
 * Renders an EJS template from the `templates/` directory of `profile` into the target path and substitutes variables.
 */
export const render = async (
  profile: string,
  template: string,
  target: string,
  variables: Record<string, string | number | boolean> = {},
): Promise<void> => {
  const absTemplate = getSourcePath(profile, "templates", template)
  const absTarget = getTargetPath(target)

  let source: string
  try {
    source = await readFile(absTemplate, "utf8")
  } catch (err) {
    const code =
      (err as NodeJS.ErrnoException | null)?.code === "ENOENT"
        ? "ENOENT"
        : "IO_ERROR"
    throw new UtilError(code, `Failed to read template ${absTemplate}`, {
      cause: err,
    })
  }

  let rendered: string
  try {
    rendered = ejs.render(source, variables)
  } catch (err) {
    throw new UtilError(
      "TEMPLATE_RENDER",
      `Failed to render template ${absTemplate}: ${err instanceof Error ? err.message : String(err)}`,
      { cause: err },
    )
  }

  try {
    await writeFile(absTarget, rendered, { encoding: "utf8", flag: "wx" })
  } catch (err) {
    if ((err as NodeJS.ErrnoException | null)?.code === "EEXIST") {
      log.info(`File ${absTarget} already exists. Skipping rendering.`)
      return
    }
    const code =
      (err as NodeJS.ErrnoException | null)?.code === "ENOENT"
        ? "ENOENT"
        : "IO_ERROR"
    throw new UtilError(code, `Failed to write file ${absTarget}`, {
      cause: err,
    })
  }
}
