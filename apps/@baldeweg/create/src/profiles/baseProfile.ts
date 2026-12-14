import { log, text } from "@clack/prompts"
import { stringify } from "yaml"
import { run as runCommand } from "../utils/command.js"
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
    await createFile(".", "README.md", `# ${options.name}`)

    await createFile(".", "LICENSE", "")
    log.info(
      "Created LICENSE file, please update it with the correct license text. https://opensource.org/licenses",
    )

    await createFile(
      ".",
      "pnpm-workspace.yaml",
      stringify({
        packages: [],
      }) + "\n",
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
        },
        null,
        2,
      ) + "\n",
    )

    await runCommand("pnpm", [
      "add",
      "-D",
      "@baldeweg/create",
      "@eslint/js",
      "@vitest/eslint-plugin",
      "@vue/eslint-config-typescript",
      "eslint",
      "eslint-config-prettier",
      "eslint-plugin-import",
      "eslint-plugin-vue",
      "globals",
      "typescript-eslint",
    ])

    await createFile(
      ".",
      ".gitignore",
      [
        "node_modules/",
        "dist/",
        "test-results/",
        "playwright-report/",
        "__pycache__/",
        ".venv/",
      ].join("\n") + "\n",
    )

    await renderTemplate("base/eslint.config.ts.ejs", "eslint.config.ts")

    await createFile(
      ".",
      ".prettierignore",
      ["pnpm-lock.yaml", "*.md", "dist/"].join("\n") + "\n",
    )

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

    await createFile(
      ".",
      "renovate.json",
      JSON.stringify(
        {
          $schema: "https://docs.renovatebot.com/renovate-schema.json",
          extends: ["config:recommended", ":disableDependencyDashboard"],
          platformAutomerge: false,
          minimumReleaseAge: "1 day",
          minimumReleaseAgeBehaviour: "timestamp-optional",
          packageRules: [
            {
              matchUpdateTypes: ["patch"],
              automerge: true,
            },
          ],
        },
        null,
        2,
      ) + "\n",
    )

    await createFile(
      ".",
      ".editorconfig",
      `# editorconfig.org
root = true

[*]
indent_style = space
indent_size = 4
charset = utf-8
trim_trailing_whitespace = true
end_of_line = lf
insert_final_newline = true

[*.{json,js,ts,vue}]
indent_size = 2

[Makefile]
indent_style = tab
indent_size = 4
`,
    )
  },
}
