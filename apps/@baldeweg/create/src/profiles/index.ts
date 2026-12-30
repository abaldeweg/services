import type { Profile } from "./../types/types.js"
import { baseProfile } from "./baseProfile/index.js"
import { devcontainerProfile } from "./devcontainerProfile/index.js"
import { goModuleProfile } from "./goModuleProfile/index.js"
import { notebookProfile } from "./notebookProfile/index.js"
import { tsLibProfile } from "./tsLibProfile/index.js"
import { tsVueProfile } from "./tsVueProfile/index.js"

/**
 * Registry of available profiles.
 */
const profiles: Record<string, Profile> = {
  baseProfile,
  devcontainerProfile,
  tsVueProfile,
  tsLibProfile,
  goModuleProfile,
  notebookProfile,
}

/**
 * Get a profile by name.
 */
export function getProfile(name: string): Profile | undefined {
  return profiles[name]
}

/**
 * List all available profiles.
 */
export function listProfiles(): Profile[] {
  return Object.values(profiles)
}
