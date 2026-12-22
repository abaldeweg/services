# Create

A simple project generator with profile-based configuration for creating a monorepo.

## Overview

## Quick Start

```bash
npx @baldeweg/create
```

## Install

```bash
pnpm install -g @baldeweg/create
```

## Usage

The CLI will prompt you to select one or more profiles to run. This will display a multi-select interface where you can choose any combination of the available profiles.

```bash
baldeweg-create
```

## Profiles

### Write a profile

A Profile is a modular action or set of actions that can be executed to scaffold, configure, or modify a project. Each profile encapsulates specific tasks, such as creating a directory structure, generating configuration files, or merging dependencies.

Profiles are defined as objects implementing the `Profile` interface (see `src/types/types.ts`):

```typescript
export interface Profile {
    name: string
    description: string
    ask?: () => Promise<void | Record<string, any>>
    run: (options: Record<string, any>) => Promise<void>
}
```

- `name`: Unique identifier for the profile.
- `description`: Short description of what the profile does.
- `ask` (optional): An async function to prompt the user for input before running the profile.
- `run`: The main async function that performs the profile's action.

Here is a minimal example of a profile that creates a basic directory structure:

```typescript
import { createDirs } from "../../helpers/createDirs.js"
import { Profile } from "../../types/types"

export const baseAction: Profile = {
    name: "base",
    description:
        "Create basic directory structure with apps/ and packages/ directories",
    run: async (options) => {
        createDirs(["apps", "packages"])
    },
}
```

To make your profile available add it to the `profiles` object in `src/profiles/index.ts`.

Each profile lives in its own directory `src/profiles/<profileName>/`. The profile source is `index.ts`. Static files that are copied without modification are stored in `files/`, and EJS templates are stored in `templates/`. Only `.ejs` files belong in `templates/`. Use `render(profile, template, target, vars)` for templates and `copy(profile, source, target)` for static files, where `profile` is the directory name. The build copies `files/` and `templates/` to `dist/`.

## Template Engine

This project uses EJS for template rendering. You can use EJS syntax in your templates, including variables and logic such as if statements and loops. Templates are read from the `templates/` directory of the profile.

Example

```js
Hello <%= name %>!
```

See the [EJS documentation](https://ejs.co/#docs) for more details.
