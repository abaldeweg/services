import { log, text, select } from "@clack/prompts"
import { parse, stringify } from "yaml"
import { run as runCommand } from "../../utils/command.js"
import { create as createDir } from "../../utils/dir.js"
import { UtilError } from "../../utils/errors.js"
import {
  create as createFile,
  exists as existsFile,
  read as readFile,
} from "../../utils/file.js"
import { dirs as listPkgDirs, exists as existsPkg } from "../../utils/pkg.js"
import { slug } from "../../utils/string.js"
import { render as renderTemplate } from "../../utils/template.js"
import type { Profile } from "../../types/types.js"

/**
 * Create a typescript library.
 */
const SCOPED_NAME_PATTERN = /^[a-zA-Z0-9_@/-]+$/

export const tsLibProfile: Profile = {
  id: "tsLibProfile",
  name: "TypeScript Library",
  description: "Creates a typescript library.",
  ask: async () => {
    const name = await text({
      message: "What's the name of the library?",
      placeholder: "Library Name",
      initialValue: "ts_library",
      validate(value) {
        if (!value || value.length === 0) return `Value is required!`
        if (!SCOPED_NAME_PATTERN.test(value)) {
          return "Name must only contain letters, numbers, hyphens (-), underscores (_), at (@), and slash (/)."
        }
      },
    })

    const repo = await text({
      message: "What's the repository URL of the library?",
      placeholder: "Repository URL",
      initialValue: "https://github.com/abaldeweg/services.git",
      validate(value) {
        if (!value || value.length === 0) return `Value is required!`
      },
    })

    const packageDirs = await listPkgDirs(".")
    const pkgDir = await select({
      message: "Which package directory should the module be created in?",
      options: packageDirs.map((d) => ({ value: d, label: d })),
    })

    return { name, repo, pkgDir }
  },
  run: async (options) => {
    const name = String(options.name)
    const outputDir = String(options.pkgDir)

    if (await existsPkg(".", name)) {
      throw new Error(
        `A package with the name ${name} already exists! Can't have have a package with same name in any of the packages dirs.`,
      )
    }

    const dirs = [
      ".github",
      ".github/workflows",
      `${outputDir}/${name}`,
      `${outputDir}/${name}/src`,
    ]
    for (const path of dirs) {
      try {
        await createDir(path, { recursive: true })
      } catch (err) {
        if (err instanceof UtilError && err.code === "EXISTS") {
          log.info(`${err.message}. Skipping.`)
        } else {
          log.error(err instanceof Error ? err.message : String(err))
          throw err
        }
      }
    }

    try {
      await createFile(
        `${outputDir}/${name}`,
        "package.json",
        JSON.stringify(
          {
            name,
            type: "module",
            version: "0.0.0",
            main: "dist/index.js",
            types: "dist/index.d.ts",
            scripts: {
              build: "tsc",
              test: "vitest",
              knip: "knip",
              lint: "eslint",
              "lint-fix": "eslint --fix",
              prettier: "prettier --check .",
              "prettier-fix": "prettier --write .",
            },
            devDependencies: {
              "@types/ejs": "3.1.5",
              "@types/js-yaml": "4.0.9",
              "@types/node": "24.8.1",
              knip: "5.82.0",
              prettier: "3.8.0",
              typescript: "5.9.3",
              vitest: "3.2.4",
            },
            repository: {
              type: "git",
              url: options.repo,
            },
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
      await renderTemplate(
        "tsLibProfile",
        "npmrc.ejs",
        `${outputDir}/${name}/.npmrc`,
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
        `${outputDir}/${name}`,
        "tsconfig.json",
        JSON.stringify(
          {
            compilerOptions: {
              outDir: "./dist",
              module: "nodenext",
              target: "esnext",
              types: ["vitest/globals"],
              sourceMap: true,
              declaration: true,
              declarationMap: true,
              noUncheckedIndexedAccess: true,
              exactOptionalPropertyTypes: true,
              strict: true,
              verbatimModuleSyntax: true,
              isolatedModules: true,
              noUncheckedSideEffectImports: true,
              moduleDetection: "force",
              skipLibCheck: true,
            },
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
      await renderTemplate(
        "tsLibProfile",
        "vitest.config.ts.ejs",
        `${outputDir}/${name}/vitest.config.ts`,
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
      await createFile(`${outputDir}/${name}/src`, "index.ts", "")
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    try {
      await createFile(`${outputDir}/${name}/src`, "index.test.ts", "")
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    try {
      await createFile(`${outputDir}/${name}`, "README.md", `# ${name}\n\n`)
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
        `${outputDir}/${name}`,
        "CHANGELOG.md",
        `# Changelog\n\n`,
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
        "tsLibProfile",
        "release.yaml.ejs",
        `.github/workflows/release_${slug(name)}.yaml`,
        { outputDir, name },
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
        "tsLibProfile",
        "ci.yaml.ejs",
        `.github/workflows/ci_${slug(name)}.yaml`,
        { name, outputDir },
      )
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    if (!(await existsFile(".", "pnpm-workspace.yaml"))) {
      try {
        await createFile(
          ".",
          "pnpm-workspace.yaml",
          stringify({ packages: [] }) + "\n",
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
    const workspace: { packages?: string[] } =
      parse(await readFile(".", "pnpm-workspace.yaml")) ?? {}
    try {
      await createFile(
        ".",
        "pnpm-workspace.yaml",
        stringify({
          ...workspace,
          packages: [...(workspace.packages ?? []), `${outputDir}/${name}/`],
        }),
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

    try {
      const { stdout, stderr } = await runCommand("pnpm", ["install"])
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
  },
}
