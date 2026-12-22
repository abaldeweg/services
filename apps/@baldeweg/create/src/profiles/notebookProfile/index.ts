import { text } from "@clack/prompts"
import { run as runCommand } from "../../utils/command.js"
import { create as createDir } from "../../utils/dir.js"
import { create as createFile } from "../../utils/file.js"
import { slug } from "../../utils/string.js"
import type { Profile } from "../../types/types.js"

/**
 * Creates a notebook in notebooks/.
 */
export const notebookProfile: Profile = {
  id: "notebookProfile",
  name: "Notebook",
  description: "Creates a notebook.",
  ask: async () => {
    const name = await text({
      message: "What's the name of the project?",
      placeholder: "Name",
      initialValue: "notebook",
      validate(value) {
        if (!value || value.length === 0) return `Value is required!`
        if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
          return "Name must only contain letters, numbers, hyphens (-), and underscores (_)."
        }
      },
    })

    return { name }
  },
  run: async (options) => {
    const name = String(options.name)

    const dirs = [
      `notebooks/${name}`,
      `notebooks/${name}/data`,
      `notebooks/${name}/export`,
      `notebooks/${name}/lib`,
    ]
    for (const path of dirs) {
      await createDir(path, { recursive: true })
    }

    await createFile(`notebooks/${name}`, "README.md", "# Notebook")

    await createFile(`notebooks/${name}`, "notebook.ipynb", "")

    await createFile(
      `notebooks/${name}`,
      "requirements.txt",
      "ipywidgets==8.1.7\nmatplotlib==3.10.7\npandas == 2.3.3",
    )

    await runCommand("python", ["-m", "venv", ".venv"], `notebooks/${name}`)
    await runCommand(
      ".venv/bin/pip",
      ["install", "-r", "requirements.txt"],
      `notebooks/${name}`,
    )
    await runCommand(
      ".venv/bin/pip",
      ["install", "ipykernel"],
      `notebooks/${name}`,
    )
    await runCommand(
      ".venv/bin/python",
      [
        "-m",
        "ipykernel",
        "install",
        "--user",
        `--name=${slug(name)}-venv`,
        `--display-name='${name} Venv'`,
      ],
      `notebooks/${name}`,
    )
  },
}
