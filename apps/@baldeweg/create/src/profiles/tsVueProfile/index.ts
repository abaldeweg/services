import { log, text } from "@clack/prompts"
import { parse, stringify } from "yaml"
import { run as runCommand } from "../../utils/command.js"
import { create as createDir } from "../../utils/dir.js"
import { UtilError } from "../../utils/errors.js"
import {
  copy as copyFile,
  create as createFile,
  exists as existsFile,
  read as readFile,
} from "../../utils/file.js"
import { exists as existsPkg } from "../../utils/pkg.js"
import { slug } from "../../utils/string.js"
import { render as renderTemplate } from "../../utils/template.js"
import type { Profile } from "../../types/types.js"

/**
 * Creates a Vue 3 + Vite app in apps/.
 */
const SCOPED_NAME_PATTERN = /^[a-zA-Z0-9_@/-]+$/
const NAME_PATTERN = /^[a-zA-Z0-9_-]+$/
const HEX_COLOR_PATTERN = /^#([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/

export const tsVueProfile: Profile = {
  id: "tsVueProfile",
  name: "TypeScript Vue App",
  description: "Creates a Vue 3 + Vite app in apps/.",
  ask: async () => {
    const name = await text({
      message: "What's the name of the package?",
      placeholder: "Package Name",
      initialValue: "ts_vue",
      validate(value) {
        if (!value || value.length === 0) return `Value is required!`
        if (!SCOPED_NAME_PATTERN.test(value)) {
          return "Name must only contain letters, numbers, hyphens (-), underscores (_), at (@), and slash (/)."
        }
      },
    })

    const shortName = await text({
      message:
        "What's the short name of the package? It will be used in the manifest for the PWA.",
      placeholder: "Short Package Name",
      initialValue: "ts_vue",
      validate(value) {
        if (!value || value.length === 0) return `Value is required!`
        if (!NAME_PATTERN.test(value)) {
          return "Name must only contain letters, numbers, hyphens (-) and underscores (_)."
        }
      },
    })

    const description = await text({
      message: "What's the description of the package?",
      placeholder: "Description",
      initialValue: "Description",
    })

    const license = await text({
      message: "What's the license of the package?",
      placeholder: "License",
      initialValue: "",
    })

    const repo = await text({
      message: "What's the repository URL of the app?",
      placeholder: "Repository URL",
      initialValue: "https://github.com/abaldeweg/services.git",
      validate(value) {
        if (!value || value.length === 0) return `Value is required!`
      },
    })

    const color = await text({
      message: "Which theme color should be used (hex code)?",
      placeholder: "Hex color, e.g. #d31e27",
      initialValue: "#d31e27",
      validate(value) {
        if (!value || value.length === 0) return `Value is required!`
        if (!HEX_COLOR_PATTERN.test(value)) {
          return "Enter a valid hex color (e.g. #d31e27 or #f00)"
        }
      },
    })

    return { name, shortName, license, repo, color, description }
  },
  run: async (options) => {
    const name = String(options.name)
    const shortName = String(options.shortName)
    const description = String(options.description)
    const color = String(options.color)

    if (await existsPkg(".", name)) {
      throw new Error(
        `A package with the name ${name} already exists! Can't have have a package with same name in any of the packages dirs.`,
      )
    }

    const dirs = [
      ".github",
      ".github/workflows",
      `apps/${name}`,
      `apps/${name}/src`,
      `apps/${name}/src/components`,
      `apps/${name}/src/composables`,
      `apps/${name}/src/i18n`,
      `apps/${name}/src/i18n/locales`,
      `apps/${name}/src/layouts`,
      `apps/${name}/src/router`,
      `apps/${name}/src/types`,
      `apps/${name}/src/views`,
      `apps/${name}/public`,
      `apps/${name}/docker`,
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

    // root
    try {
      await createFile(`apps/${name}`, ".env", "VITE_BASE_URL=/\n")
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
        "tsVueProfile",
        "Dockerfile.ejs",
        `apps/${name}/Dockerfile`,
        {
          name,
        },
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
        "tsVueProfile",
        "env.d.ts.ejs",
        `apps/${name}/env.d.ts`,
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
        "tsVueProfile",
        "index.html.ejs",
        `apps/${name}/index.html`,
        {
          name,
          color,
          description,
        },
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
        `apps/${name}`,
        "package.json",
        JSON.stringify(
          {
            name,
            version: "0.0.0",
            type: "module",
            scripts: {
              dev: "vite",
              build: "vite build",
              preview: "vite preview",
              test: "vitest",
              knip: "knip",
              lint: "eslint",
              "lint-fix": "eslint --fix",
              i18n: "x18n check",
              prettier: "prettier --check .",
              "prettier-fix": "prettier --write .",
            },
            dependencies: {
              vue: "3.5.24",
              "vue-router": "4.6.3",
            },
            devDependencies: {
              "@baldeweg/ui": "0.18.1",
              "@tsconfig/node24": "24.0.1",
              "@types/ejs": "3.1.5",
              "@types/jsdom": "27.0.0",
              "@types/js-yaml": "4.0.9",
              "@types/node": "24.10.0",
              "@unhead/vue": "2.0.19",
              "@vitejs/plugin-vue": "6.0.1",
              "@vue/eslint-config-prettier": "10.2.0",
              "@vue/test-utils": "2.4.6",
              "@vue/tsconfig": "0.8.1",
              "@x18n/cli": "0.3.2",
              axios: "1.13.2",
              jsdom: "27.1.0",
              knip: "5.82.0",
              prettier: "3.6.2",
              typescript: "5.9.3",
              vite: "7.2.2",
              "vite-plugin-pwa": "1.1.0",
              "vite-plugin-vue-devtools": "8.0.5",
              "vite-plugin-webfont-dl": "3.11.1",
              vitest: "4.0.8",
              "vue-i18n": "11.1.12",
              "vue-tsc": "3.1.3",
            },
            license: options.license || undefined,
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
      await renderTemplate("tsVueProfile", "npmrc.ejs", `apps/${name}/.npmrc`)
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
        `apps/${name}`,
        "tsconfig.app.json",
        JSON.stringify(
          {
            extends: "@vue/tsconfig/tsconfig.dom.json",
            include: ["env.d.ts", "src/**/*", "src/**/*.vue"],
            exclude: ["src/**/*.test.ts"],
            compilerOptions: {
              tsBuildInfoFile: "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
              paths: {
                "@/*": ["./src/*"],
              },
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
      await createFile(
        `apps/${name}`,
        "tsconfig.json",
        JSON.stringify(
          {
            files: [],
            references: [
              {
                path: "./tsconfig.node.json",
              },
              {
                path: "./tsconfig.app.json",
              },
              {
                path: "./tsconfig.vitest.json",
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
        `apps/${name}`,
        "tsconfig.node.json",
        JSON.stringify(
          {
            extends: "@tsconfig/node24/tsconfig.json",
            include: ["vite.config.*", "vitest.config.*", "eslint.config.*"],
            compilerOptions: {
              noEmit: true,
              tsBuildInfoFile: "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
              module: "ESNext",
              moduleResolution: "Bundler",
              types: ["node"],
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
      await createFile(
        `apps/${name}`,
        "tsconfig.vitest.json",
        JSON.stringify(
          {
            extends: "./tsconfig.app.json",
            include: ["src/**/*.test.ts", "env.d.ts"],
            exclude: [],
            compilerOptions: {
              tsBuildInfoFile:
                "./node_modules/.tmp/tsconfig.vitest.tsbuildinfo",
              lib: [],
              types: ["node", "jsdom", "vitest/globals"],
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
        "tsVueProfile",
        "vite.config.ts.ejs",
        `apps/${name}/vite.config.ts`,
        {
          name,
          color,
          description,
          short_name: shortName,
        },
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
        "tsVueProfile",
        "cloudbuild.yaml.ejs",
        `apps/${name}/cloudbuild.yaml`,
        {
          name,
        },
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
      await createFile(`apps/${name}`, "README.md", `# ${name}\n\n`)
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    try {
      await createFile(`apps/${name}`, "CHANGELOG.md", `# Changelog\n\n`)
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    // src
    try {
      await renderTemplate(
        "tsVueProfile",
        "App.vue.ejs",
        `apps/${name}/src/App.vue`,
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
        "tsVueProfile",
        "main.ts.ejs",
        `apps/${name}/src/main.ts`,
        {
          name,
        },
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
        "tsVueProfile",
        "unit.setup.ts.ejs",
        `apps/${name}/src/unit.setup.ts`,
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
        "tsVueProfile",
        "HomeWelcome.test.ts.ejs",
        `apps/${name}/src/components/HomeWelcome.test.ts`,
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
        "tsVueProfile",
        "HomeWelcome.vue.ejs",
        `apps/${name}/src/components/HomeWelcome.vue`,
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
        `apps/${name}/src/i18n/locales`,
        "de.json",
        JSON.stringify(
          {
            welcome: "Willkommen",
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
        `apps/${name}/src/i18n/locales`,
        "en.json",
        JSON.stringify(
          {
            welcome: "Welcome",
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
        "tsVueProfile",
        "i18n_index.ts.ejs",
        `apps/${name}/src/i18n/index.ts`,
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
      await copyFile(
        "tsVueProfile",
        "DefaultLayout.vue",
        `apps/${name}/src/layouts/DefaultLayout.vue`,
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
        "tsVueProfile",
        "router_index.ts.ejs",
        `apps/${name}/src/router/index.ts`,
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
        "tsVueProfile",
        "baldeweg-ui.d.ts.ejs",
        `apps/${name}/src/types/baldeweg-ui.d.ts`,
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
        "tsVueProfile",
        "HomeView.vue.ejs",
        `apps/${name}/src/views/HomeView.vue`,
      )
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    // public
    try {
      await copyFile(
        "tsVueProfile",
        "android-chrome-192x192.png",
        `apps/${name}/public/android-chrome-192x192.png`,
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
      await copyFile(
        "tsVueProfile",
        "android-chrome-512x512.png",
        `apps/${name}/public/android-chrome-512x512.png`,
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
      await copyFile(
        "tsVueProfile",
        "apple-touch-icon.png",
        `apps/${name}/public/apple-touch-icon.png`,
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
      await copyFile(
        "tsVueProfile",
        "favicon.ico",
        `apps/${name}/public/favicon.ico`,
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
      await copyFile(
        "tsVueProfile",
        "favicon.svg",
        `apps/${name}/public/favicon.svg`,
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
        "tsVueProfile",
        "robots.txt.ejs",
        `apps/${name}/public/robots.txt`,
      )
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    // docker
    try {
      await renderTemplate(
        "tsVueProfile",
        "httpd.conf.ejs",
        `apps/${name}/docker/httpd.conf`,
      )
    } catch (err) {
      if (err instanceof UtilError && err.code === "EXISTS") {
        log.info(`${err.message}. Skipping.`)
      } else {
        log.error(err instanceof Error ? err.message : String(err))
        throw err
      }
    }

    // ci
    try {
      await renderTemplate(
        "tsVueProfile",
        "release.yaml.ejs",
        `.github/workflows/release_${slug(name)}.yaml`,
        { name },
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
        "tsVueProfile",
        "ci.yaml.ejs",
        `.github/workflows/ci_${slug(name)}.yaml`,
        { name },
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
          packages: [...(workspace.packages ?? []), `apps/${name}/`],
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
