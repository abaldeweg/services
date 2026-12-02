import { log, text } from "@clack/prompts"
import { stringify } from "yaml"
import { create as createDir } from "../utils/dir.js"
import { create as createFile } from "../utils/file.js"
import { render as renderTemplate } from "../utils/template.js"
import type { Profile } from "../types/types.js"

/**
 * Creates basic directory structure and files.
 */
export const baseProfile: Profile = {
  id: "baseProfile",
  name: "Base",
  description: "Creates basic directory structure and files.",
  ask: async () => {
    const name = await text({
      message: "What's the name of the project?",
      placeholder: "Name",
      initialValue: "My Project",
      validate(value: string | undefined) {
        if (!value || value.length === 0) return `Value is required!`
      },
    })

    const description = await text({
      message: "What's the description of the project?",
      placeholder: "Description",
      initialValue: "",
    })

    const license = await text({
      message: "What license do you want to use?",
      placeholder: "License",
      initialValue: "",
    })

    return { name, description, license }
  },
  run: async (options) => {
    const dirs = ["apps", "packages", "notebooks", "scripts"]
    for (const path of dirs) {
      await createDir(path, { recursive: true })
    }

    await createFile(".", "README.md", `# ${options.name}`)

    await createFile(
      ".",
      "renovate.json",
      JSON.stringify(
        {
          extends: ["config:base", ":disableDependencyDashboard"],
          platformAutomerge: false,
          minimumReleaseAge: "1 day",
          minimumReleaseAgeBehaviour: "timestamp-optional",
          packageRules: [
            {
              updateTypes: ["patch"],
              automerge: true,
              requiredStatusChecks: ["ci/tests"],
            },
          ],
        },
        null,
        2,
      ) + "\n",
    )

    await createFile(
      ".",
      "knip.json",
      JSON.stringify(
        {
          $schema: "https://unpkg.com/knip@5/schema.json",
          workspaces: {
            "apps/**": {},
            "packages/**": {},
          },
          ignoreDependencies: ["vue-tsc"],
          ignoreFiles: ["**/env.d.ts", "**/baldeweg-ui.d.ts"],
        },
        null,
        2,
      ) + "\n",
    )

    await createFile(".", "LICENSE", "")
    log.info(
      "Created LICENSE file, please update it with the correct license text. https://opensource.org/licenses",
    )

    await createFile(
      ".",
      "package.json",
      JSON.stringify(
        {
          name: "root",
          version: "0.0.0",
          description: options.description,
          type: "module",
          license: options.license,
          devDependencies: {
            "@baldeweg/create": "0.3.0",
            "@eslint/js": "9.39.2",
            "@vitest/eslint-plugin": "1.6.6",
            "@vue/eslint-config-typescript": "14.6.0",
            eslint: "9.39.2",
            "eslint-config-prettier": "10.1.8",
            "eslint-plugin-import": "2.32.0",
            "eslint-plugin-vue": "10.7.0",
            globals: "17.0.0",
            "typescript-eslint": "8.53.0",
          },
        },
        null,
        2,
      ) + "\n",
    )

    await renderTemplate("base/eslint.config.ts.ejs", "eslint.config.ts")
    await renderTemplate("base/.prettierignore.ejs", ".prettierignore")

    await createFile(
      ".",
      ".prettierrc.json",
      JSON.stringify(
        {
          $schema: "https://json.schemastore.org/prettierrc",
          semi: false,
        },
        null,
        2,
      ) + "\n",
    )

    await renderTemplate("base/.gitignore.ejs", ".gitignore")

    await renderTemplate("base/.editorconfig.ejs", ".editorconfig")

    await createFile(
      ".",
      "pnpm-workspace.yaml",
      stringify({
        packages: [],
      }) + "\n",
    )
  },
}
