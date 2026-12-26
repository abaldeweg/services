import { log, multiselect } from "@clack/prompts"
import { create as createDir } from "../../utils/dir.js"
import { UtilError } from "../../utils/errors.js"
import { create as createFile, read as readFile } from "../../utils/file.js"
import type { Devcontainer, Profile } from "../../types/types.js"

/**
 * Creates a basic devcontainer with base image and features.
 */
export const devcontainerProfile: Profile = {
  id: "devcontainerProfile",
  name: "Devcontainer",
  description: "Creates a basic devcontainer with base image and features.",
  ask: async () => {
    const ecosystems = await multiselect({
      message: "Which ecosystems do you want to use?",
      options: [
        { value: "js", label: "JavaScript/ TypeScript/ VueJS" },
        { value: "go", label: "Go" },
        { value: "python", label: "Python/ Notebooks" },
      ],
    })

    return { ecosystems }
  },
  run: async (options) => {
    type RunOptions = { ecosystems?: string[] }
    const opts = options as RunOptions | undefined
    const ecosystems = Array.isArray(opts?.ecosystems)
      ? (opts.ecosystems as string[])
      : []

    try {
      await createDir(".devcontainer", { recursive: true })
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    try {
      await createFile(".devcontainer", "devcontainer.json", "{}\n")
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    // base
    const base = JSON.parse(
      await readFile(".devcontainer", "devcontainer.json"),
    ) as Devcontainer
    try {
      await createFile(
        ".devcontainer",
        "devcontainer.json",
        JSON.stringify(
          {
            ...base,
            name: "Monorepo",
            image: "mcr.microsoft.com/devcontainers/base:ubuntu-24.04",
            features: {
              "ghcr.io/abaldeweg/services/bash:0.2.0": {},
            },
            postCreateCommand: [],
            customizations: {
              vscode: {
                extensions: [
                  "mikestead.dotenv",
                  "EditorConfig.EditorConfig",
                  "DavidAnson.vscode-markdownlint",
                  "christian-kohler.path-intellisense",
                  "docker.docker",
                ],
              },
            },
          },
          null,
          2,
        ) + "\n",
        { overwrite: true },
      )
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    // js
    if (ecosystems.includes("js")) {
      const devcontainer = JSON.parse(
        await readFile(".devcontainer", "devcontainer.json"),
      ) as Devcontainer
      devcontainer.features["ghcr.io/devcontainers/features/node:1.6.3"] = {
        version: "24",
        installPnpm: "true",
      }
      devcontainer.postCreateCommand = ["pnpm install"]
      devcontainer.customizations.vscode.extensions.push(
        "dbaeumer.vscode-eslint",
        "esbenp.prettier-vscode",
        "Vue.volar",
        "vitest.explorer",
        "mrmlnc.vscode-apache",
        "redhat.vscode-yaml",
      )
      try {
        await createFile(
          ".devcontainer",
          "devcontainer.json",
          JSON.stringify(devcontainer, null, 2) + "\n",
          { overwrite: true },
        )
      } catch (err) {
        if (err instanceof UtilError && err.code === "EXISTS") {
          log.info(`${err.message}. Skipping.`)
        } else {
          log.error(err instanceof Error ? err.message : String(err))
          throw err
        }
      }
    }

    // go
    if (ecosystems.includes("go")) {
      const devcontainer = JSON.parse(
        await readFile(".devcontainer", "devcontainer.json"),
      ) as Devcontainer
      devcontainer.features["ghcr.io/devcontainers/features/go:1.3.2"] = {}
      devcontainer.features["ghcr.io/guiyomh/features/goreleaser:0.1.1"] = {}
      devcontainer.customizations.vscode.extensions.push(
        "golang.go",
        "mrmlnc.vscode-apache",
        "redhat.vscode-yaml",
      )
      try {
        await createFile(
          ".devcontainer",
          "devcontainer.json",
          JSON.stringify(devcontainer, null, 2) + "\n",
          { overwrite: true },
        )
      } catch (err) {
        if (err instanceof UtilError && err.code === "EXISTS") {
          log.info(`${err.message}. Skipping.`)
        } else {
          log.error(err instanceof Error ? err.message : String(err))
          throw err
        }
      }
    }

    // python
    if (ecosystems.includes("python")) {
      const devcontainer = JSON.parse(
        await readFile(".devcontainer", "devcontainer.json"),
      ) as Devcontainer
      devcontainer.features["ghcr.io/devcontainers/features/python:1.7.1"] = {}
      devcontainer.customizations.vscode.extensions.push(
        "ms-toolsai.jupyter",
        "ms-python.python",
        "mechatroner.rainbow-csv",
        "ms-python.black-formatter",
        "ms-python.isort",
      )
      try {
        await createFile(
          ".devcontainer",
          "devcontainer.json",
          JSON.stringify(devcontainer, null, 2) + "\n",
          { overwrite: true },
        )
      } catch (err) {
        if (err instanceof UtilError && err.code === "EXISTS") {
          log.info(`${err.message}. Skipping.`)
        } else {
          log.error(err instanceof Error ? err.message : String(err))
          throw err
        }
      }
    }

    // remove duplicate extensions, keeping the first occurrence
    const devcontainer = JSON.parse(
      await readFile(".devcontainer", "devcontainer.json"),
    ) as Devcontainer
    devcontainer.customizations.vscode.extensions = [
      ...new Set(devcontainer.customizations.vscode.extensions),
    ]
    try {
      await createFile(
        ".devcontainer",
        "devcontainer.json",
        JSON.stringify(devcontainer, null, 2) + "\n",
        { overwrite: true },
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
