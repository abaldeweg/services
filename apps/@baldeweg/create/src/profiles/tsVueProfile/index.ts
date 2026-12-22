import { text } from "@clack/prompts"
import { parse, stringify } from "yaml"
import { run as runCommand } from "../../utils/command.js"
import { create as createDir } from "../../utils/dir.js"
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
        if (!/^[a-zA-Z0-9_@/-]+$/.test(value)) {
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
        if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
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
        if (!/^#([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/.test(value)) {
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
      await createDir(path, { recursive: true })
    }

    // root
    await createFile(`apps/${name}`, ".env", "VITE_BASE_URL=/\n")

    await renderTemplate(
      "tsVueProfile",
      "Dockerfile.ejs",
      `apps/${name}/Dockerfile`,
      {
        name,
      },
    )

    await renderTemplate(
      "tsVueProfile",
      "env.d.ts.ejs",
      `apps/${name}/env.d.ts`,
    )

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

    await renderTemplate("tsVueProfile", "npmrc.ejs", `apps/${name}/.npmrc`)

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

    await createFile(
      `apps/${name}`,
      "tsconfig.vitest.json",
      JSON.stringify(
        {
          extends: "./tsconfig.app.json",
          include: ["src/**/*.test.ts", "env.d.ts"],
          exclude: [],
          compilerOptions: {
            tsBuildInfoFile: "./node_modules/.tmp/tsconfig.vitest.tsbuildinfo",
            lib: [],
            types: ["node", "jsdom", "vitest/globals"],
          },
        },
        null,
        2,
      ) + "\n",
    )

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

    await renderTemplate(
      "tsVueProfile",
      "cloudbuild.yaml.ejs",
      `apps/${name}/cloudbuild.yaml`,
      {
        name,
      },
    )

    await createFile(`apps/${name}`, "README.md", `# ${name}\n\n`)

    await createFile(`apps/${name}`, "CHANGELOG.md", `# Changelog\n\n`)

    // src
    await renderTemplate(
      "tsVueProfile",
      "App.vue.ejs",
      `apps/${name}/src/App.vue`,
    )

    await renderTemplate(
      "tsVueProfile",
      "main.ts.ejs",
      `apps/${name}/src/main.ts`,
      {
        name,
      },
    )

    await renderTemplate(
      "tsVueProfile",
      "unit.setup.ts.ejs",
      `apps/${name}/src/unit.setup.ts`,
    )

    await renderTemplate(
      "tsVueProfile",
      "HomeWelcome.test.ts.ejs",
      `apps/${name}/src/components/HomeWelcome.test.ts`,
    )

    await renderTemplate(
      "tsVueProfile",
      "HomeWelcome.vue.ejs",
      `apps/${name}/src/components/HomeWelcome.vue`,
    )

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

    await renderTemplate(
      "tsVueProfile",
      "i18n_index.ts.ejs",
      `apps/${name}/src/i18n/index.ts`,
    )

    await copyFile(
      "tsVueProfile",
      "DefaultLayout.vue",
      `apps/${name}/src/layouts/DefaultLayout.vue`,
    )

    await renderTemplate(
      "tsVueProfile",
      "router_index.ts.ejs",
      `apps/${name}/src/router/index.ts`,
    )

    await renderTemplate(
      "tsVueProfile",
      "baldeweg-ui.d.ts.ejs",
      `apps/${name}/src/types/baldeweg-ui.d.ts`,
    )

    await renderTemplate(
      "tsVueProfile",
      "HomeView.vue.ejs",
      `apps/${name}/src/views/HomeView.vue`,
    )

    // public
    await copyFile(
      "tsVueProfile",
      "android-chrome-192x192.png",
      `apps/${name}/public/android-chrome-192x192.png`,
    )

    await copyFile(
      "tsVueProfile",
      "android-chrome-512x512.png",
      `apps/${name}/public/android-chrome-512x512.png`,
    )

    await copyFile(
      "tsVueProfile",
      "apple-touch-icon.png",
      `apps/${name}/public/apple-touch-icon.png`,
    )

    await copyFile(
      "tsVueProfile",
      "favicon.ico",
      `apps/${name}/public/favicon.ico`,
    )

    await copyFile(
      "tsVueProfile",
      "favicon.svg",
      `apps/${name}/public/favicon.svg`,
    )

    await renderTemplate(
      "tsVueProfile",
      "robots.txt.ejs",
      `apps/${name}/public/robots.txt`,
    )

    // docker
    await renderTemplate(
      "tsVueProfile",
      "httpd.conf.ejs",
      `apps/${name}/docker/httpd.conf`,
    )

    // ci
    await renderTemplate(
      "tsVueProfile",
      "release.yaml.ejs",
      `.github/workflows/release_${slug(name)}.yaml`,
      { name },
    )

    await renderTemplate(
      "tsVueProfile",
      "ci.yaml.ejs",
      `.github/workflows/ci_${slug(name)}.yaml`,
      { name },
    )

    if (!(await existsFile(".", "pnpm-workspace.yaml"))) {
      await createFile(
        ".",
        "pnpm-workspace.yaml",
        stringify({ packages: [] }) + "\n",
      )
    }
    const workspace: { packages?: string[] } =
      parse(await readFile(".", "pnpm-workspace.yaml")) ?? {}
    await createFile(
      ".",
      "pnpm-workspace.yaml",
      stringify({
        ...workspace,
        packages: [...(workspace.packages ?? []), `apps/${name}/`],
      }),
      { overwrite: true },
    )

    await runCommand("pnpm", ["install"])
  },
}
