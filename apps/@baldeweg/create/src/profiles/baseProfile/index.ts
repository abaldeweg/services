import { log, text } from "@clack/prompts"
import { run as runCommand } from "../../utils/command.js"
import { UtilError } from "../../utils/errors.js"
import { create as createFile } from "../../utils/file.js"
import { render as renderTemplate } from "../../utils/template.js"
import type { Profile } from "../../types/types.js"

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
    try {
      await createFile(".", "README.md", `# ${options.name}`)
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    try {
      await createFile(".", "LICENSE", "")
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }
    log.info(
      "Created LICENSE file, please update it with the correct license text. https://opensource.org/licenses",
    )

    try {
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
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    try {
      const { stdout, stderr } = await runCommand("pnpm", [
        "add",
        "-D",
        "@baldeweg/create",
        "@e18e/eslint-plugin",
        "@eslint/js",
        "@vitest/eslint-plugin",
        "@vue/eslint-config-typescript",
        "eslint",
        "eslint-plugin-import",
        "eslint-plugin-vue",
        "eslint-plugin-vuejs-accessibility",
        "globals",
        "typescript-eslint",
      ])
      if (stdout.trim()) log.info(stdout.trim())
      if (stderr.trim()) log.error(stderr.trim())
    } catch (err) {
      if (err instanceof UtilError && err.output) {
        if (err.output.stdout.trim()) log.info(err.output.stdout.trim())
        if (err.output.stderr.trim()) log.error(err.output.stderr.trim())
      }
      log.error(err instanceof Error ? err.message : String(err))
      throw err
    }

    try {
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
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    try {
      await renderTemplate(
        "baseProfile",
        "eslint.config.ts.ejs",
        "eslint.config.ts",
      )
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    try {
      await createFile(
        ".",
        ".prettierignore",
        ["pnpm-lock.yaml", "*.md", "dist/"].join("\n") + "\n",
      )
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    try {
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
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    try {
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
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    try {
      await createFile(
        ".",
        "renovate.json",
        JSON.stringify(
          {
            $schema: "https://docs.renovatebot.com/renovate-schema.json",
            extends: [
              "config:recommended",
              ":disableDependencyDashboard",
              "helpers:pinGitHubActionDigests",
            ],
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
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    try {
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
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }
  },
}
