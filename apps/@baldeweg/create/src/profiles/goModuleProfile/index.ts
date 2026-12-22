import { existsSync } from "fs"
import { text, select } from "@clack/prompts"
import { run as runCommand } from "../../utils/command.js"
import { create as createDir } from "../../utils/dir.js"
import { create as createFile } from "../../utils/file.js"
import { dirs as listPkgDirs, exists as existsPkg } from "../../utils/pkg.js"
import { render as renderTemplate } from "../../utils/template.js"
import type { Profile } from "../../types/types.js"

/**
 * Creates a go module.
 */
export const goModuleProfile: Profile = {
  id: "goModuleProfile",
  name: "Go",
  description: "Creates a go module.",
  ask: async () => {
    const name = await text({
      message: "What is the name of the module?",
      placeholder: "Name of the module",
      initialValue: "go_module",
      validate(value) {
        if (!value || value.length === 0) return `Value is required!`
        if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
          return "Name must only contain letters, numbers, hyphens (-), and underscores (_)."
        }
      },
    })

    const packageDirs = await listPkgDirs(".")
    const pkgDir = await select({
      message: "Which package directory should the module be created in?",
      options: packageDirs.map((d) => ({ value: d, label: d })),
    })

    const importPath = await text({
      message: "What is the import path of the module?",
      placeholder: "Path",
      initialValue: `github.com/abaldeweg/services/${String(pkgDir)}/${String(name)}`,
      validate(value) {
        if (!value || value.length === 0) return `Value is required!`
      },
    })

    return { name, importPath, pkgDir }
  },
  run: async (options) => {
    const name = String(options.name)
    const outputDir = String(options.pkgDir)

    if (await existsPkg(".", name)) {
      throw new Error(
        `A package with the name ${name} already exists! Can't create a package with same name in any of the packages dirs.`,
      )
    }

    const dirs = [".github", ".github/workflows", `${outputDir}/${name}`]
    for (const path of dirs) {
      await createDir(path, { recursive: true })
    }

    await renderTemplate(
      "goModuleProfile",
      "main.go.ejs",
      `${outputDir}/${name}/main.go`,
    )

    await createFile(`${outputDir}/${name}`, "README.md", `# ${name}\n\n`)

    await createFile(`${outputDir}/${name}`, "CHANGELOG.md", `# Changelog\n\n`)

    await runCommand(
      "go",
      ["mod", "init", String(options.importPath)],
      `${outputDir}/${name}`,
    )

    if (outputDir === "apps") {
      await renderTemplate(
        "goModuleProfile",
        "Dockerfile.ejs",
        `${outputDir}/${name}/Dockerfile`,
        { name },
      )
    }

    await renderTemplate(
      "goModuleProfile",
      "release.yaml.ejs",
      `.github/workflows/release_${name}.yaml`,
      { outputDir, name },
    )

    await renderTemplate(
      "goModuleProfile",
      "ci.yaml.ejs",
      `.github/workflows/ci_${name}.yaml`,
      { outputDir, name },
    )

    if (!existsSync("go.work")) {
      await runCommand("go", ["work", "init", `${outputDir}/${name}`])
    }

    await runCommand("go", ["work", "use", `${outputDir}/${name}`])
  },
}
