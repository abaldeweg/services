# Changelog

## v0.22.0

- Tracking, leading and radius are derived from base vars in `:root`: `--b-tracking-base`, `--b-leading-base` and `--b-radius-base`. Values are unchanged.
    - `--radius-m` is the base (`--b-radius-base`), `--radius-s` is half and `--radius-l` is double.
- `BSlider` arrow radius uses `--radius-m` instead of a hardcoded `20px`.

- New vars for colors, see packages/@baldeweg/ui/src/globals.css
- Adjusted values for spacing.
- Font variables are now defined in `:root` as `--b-font-family-sans`, `--b-font-family-serif`, `--b-font-family-mono`.
- Renamed theme vars and utilities:
    - `--font-sans` to `--font-body` (`font-sans` to `font-body`)
    - `--font-serif` to `--font-heading` (`font-serif` to `font-heading`)
    - `--font-mono` to `--font-code` (`font-mono` to `font-code`)
- Replaced the text size vars `--text-s`, `--text-m`, `--text-l`, `--text-xl`, `--text-2xl` and `--text-3xl` with a scale based on `--b-text-base` (`1rem`) in `:root`.
    - `--text-label` (0.8rem), `--text-body-small` (0.8rem), `--text-body` (1rem)
    - `--text-heading-1` (1.8rem) to `--text-heading-6` (1rem)

## v0.21.0

- Add backdrop filters
- Removed `BTable`, use TW-Styles instead

## v0.20.0

- Switched to TypeScript
    - Shipping also a `.d.ts` file.
- Added Tailwind utility classes
    - The tailwind plugin needs to be added to the vite config.
    - Global styles needs to be imported.
    - CSS custom properties (variables) live now in `:root`.
    - Refer to the `README.md` for more details.
- Removed class `visuallyHidden`, use `sr-only` instead
- Renamed var `--font-monospace` to `--font-mono`
- Renamed color vars:
    - `--color-neutral-10` to `--color-neutral-950`
    - `--color-neutral-08` to `--color-neutral-800`
    - `--color-neutral-06` to `--color-neutral-600`
    - `--color-neutral-04` to `--color-neutral-400`
    - `--color-neutral-02` to `--color-neutral-200`
    - `--color-neutral-00` to `--color-neutral-100`
    - `--color-primary-10` to `--color-primary-900`
    - `--color-primary-05` to `--color-primary-500`
    - `--color-primary-00` to `--color-primary-100`
    - `--color-accent-red-10` to `--color-red-900`
    - `--color-accent-red-05` to `--color-red-500`
    - `--color-accent-red-00` to `--color-red-100`
    - `--color-accent-green-10` to `--color-green-900`
    - `--color-accent-green-05` to `--color-green-500`
    - `--color-accent-green-00` to `--color-green-100`
    - `--color-accent-yellow-10` to `--color-yellow-900`
    - `--color-accent-yellow-05` to `--color-yellow-500`
    - `--color-accent-yellow-00` to `--color-yellow-100`
    - `--color-accent-blue-10` to `--color-blue-900`
    - `--color-accent-blue-05` to `--color-blue-500`
    - `--color-accent-blue-00` to `--color-blue-100`
- Removed `BBottomNav` component, use `BNavigation` instead
- Removed `BNav` component, use `BNavigation` instead
- Removed `BMasthead` component, no replacement
- Removed `BTabs` component, use `BNavigation` instead
- `<style scoped>` is now recommended
- Moved global table styles to `BTable` component.
- Replaced global styles for `a`, with class `.link`.
- Replaced global styles `h1` to `h6` with classes `.h1` to `.h6`.
- Removed global styles for `p`, use utility classes instead, e.g. `py-l px-none m-none`.
- Removed global styles for `li li`, use utility classes instead, e.g. `ml-m`.

## v0.19.0

- Removed `BBadge` component, no replacement
- Added `BNavigation` component, replaces `BBottomNav`, `BottomNavItem`, `BNav`, `BTabs` and `BTabsLink`
- Deprecated `BBottomNav`, `BottomNavItem`, `BMasthead`, `BMastheadItem`, `BNav`, `BTabs`, `BTabsLink`, use `BNavigation` instead
- Removed UMD build output from `@baldeweg/ui`; package is now ESM-only
- Changed docu regarding fonts, for the icon font it's sufficient to include the url `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght@300&display=swap`.
- Reduced build size

## v0.18.0

- Remove `eslint-config`
- Added `permanent` prop in `BPanel`

## v0.17.0

- Rework `BAlert` component, remove position args
- Remove `BFlex` component
- Remove `BSubheader` component
- Remove `content` and `hideEmpty` properties from `BBadge`

## v0.16.0

- Simplify `BForm` component structure and add button slot
- Remove components `BFormFieldset`, `BFormGroup`, `BFormHelpline`, `BFormInput`, `BFormItem`, `BFormLabel`, `BFormLegend`, `BFormSelect` and `BFormTextarea`. Components for replacement do already exist.
- `BAlert` component reworked, added position option ('block', 'top', 'bottom', 'topleft', 'topright', 'bottomleft', 'bottomright').
- Removed `BToast` component, use `BAlert` instead.
- Enhanced `BSlider` with arrows
- Improved color contrast
- Simplified `BDivider` component by removing size prop and related styles
- `BSubheader` component is deprecated
- `BFlex` component is deprecated
- The label property in `BSwitch` is now a required.
- Removed ripple effect from `BButton`

## v0.15.0

- Refactor `BList`
- Remove reference font size, browser is now the reference
- Remove `BDropdownDivider` component
- Add `BFieldset` component
- New components `BInput`, `BEditor`, `BTextarea` and `BSelect`
- Remove the `elevated` prop from `BAlert`
- Remove `BComment` component

## v0.14.0

- Refactor `BBadge` and remove `BChip`
- `BList` refactoring

## v0.13.0

- `BIcon` component removed, use `BMaterialIcon` instead <https://github.com/abaldeweg/ui/blob/main/packages/%40baldeweg/docu/components.md#bmaterialicon>
- `useLocale` removed, use unhead instead, e.g. `htmlAttrs: { lang: navigator.language }`
- remove `useRequest`, include it by yourself instead <https://github.com/abaldeweg/ui/blob/636ea240c5fb457387328ac939ae2e34cf1a3597/packages/%40baldeweg/ui/src/composables/useRequest.js>
- remove `useToast`, include it by yourself instead <https://github.com/abaldeweg/ui/blob/636ea240c5fb457387328ac939ae2e34cf1a3597/packages/%40baldeweg/ui/src/composables/useToast.js>
- `BDialog`, `BModal` and `BPanel` use modelValue instead of e.g. `visible` prop

## v0.12.0

- Locale can be set local or global in the `useLocale` composable
- Added documentation for composables
- Remove `Teleport` component from `BPanel`
- `BBadge` allows setting the badge left or right
- `useTitle` composable removed, use @unhead/vue instead <https://unhead.unjs.io/setup/vue/installation>

## v0.11.0

- `BSearch` has three new attributes: `resetLabel`, `filterLabel`, `searchLabel`
- New component `BMaterialIcon`

Props

| Name  | Type    | Default | Allowed Values | Description                               |
| ----- | ------- | ------- | -------------- | ----------------------------------------- |
| size  | Number  | 24      |                |
| color | String  |         |                | String (e.g. hex code, custom properties) |
| hover | Boolean | false   |                |

Slots

| Name    | Description |
| ------- | ----------- |
| default |

## v0.10.0

- In BSearch its possible to hide the reset button
- Redesign BAlert <https://github.com/abaldeweg/ui/blob/main/packages/%40baldeweg/ui/docu/components.md#balert>
    - 3 new CSS vars for the blue info alerts
- Rework tooltips component

## v0.9.0

- Use `prefer-color-scheme`, remove `.dark` class <https://github.com/abaldeweg/ui/blob/main/packages/%40baldeweg/ui/src/components/BApp/BApp.vue>
- Remove `useColorScheme` composable

## v0.8.0

- template-vue is now part of this project
- Loading locales was revisited <https://github.com/abaldeweg/ui/blob/main/packages/%40baldeweg/template-vue/src/i18n.js>
- Remove $t from unit.setup.js

## v0.7.0

- Rename `canHide` to `hidable` in BAlert
- Revamp `BFlex`, Remove `BFlexRow` and `BFlexCol`
- Remove subgroup and meta in BList
- Remove `useTheme`, use `useColorScheme` instead
- Remove msw
- Fix scrolling for tabs

## v0.6.0

- Add `BNav`
- Show the label after the switch
- Changed some icons

## v0.5.0

- Add arrow icons
- Revamp of the BCard component
- Allow the composition API for vue-i18n.

```js
const i18n = VueI18n.createI18n({
    legacy: false,
    allowComposition: true,
})
```

```js
import { useI18n } from "vue-i18n"
```

- Remove `useJWTAuth` and `useGCPAuth` composables

<https://github.com/abaldeweg/ui/tree/v0.4.2/packages/%40baldeweg/ui/src/composables>

## v0.4.0

- `useGCPAuth` improved

```js
import { useRequest, useGCPAuth } from "@baldeweg/ui"

const { config, setAuthHeader } = useRequest()
config.value.baseURL = import.meta.env.VITE_API

const firebaseConfig = {
    apiKey: import.meta.env.VITE_API_KEY,
    authDomain: import.meta.env.VITE_AUTH_DOMAIN,
}

const { login, token } = useGCPAuth(firebaseConfig)

setAuthHeader(token.value)
```

- `type` property in `b-masthead-item` renamed to `position`.
- `b-tabs` is scrollable horizontally

## v0.3.0

- [ui] Fix spacing in BCode
- [eslint-config] Add package `@baldeweg/eslint-config` and extend the config.

Example

```js
// .eslintrc.cjs

module.exports = {
    root: true,
    extends: ["@baldeweg/eslint-config"],
}
```

- [web-demo] Using the locale given by browser automatically. Please change filenames accordingly.

```js
// i18n.js

import { createI18n } from "vue-i18n"
import en from "@/../locales/en.json"
import de from "@/../locales/de.json"

export default createI18n({
    locale: navigator.language,
    fallbackLocale: "en",
    messages: {
        en,
        de,
    },
})
```

- Env var `VITE_I18N_LOCALE` is deprecated
- The `useTheme` composable is deprecated
- New `useColorScheme` composable. You can set dark mode with the dark attribute. After that a `.dark` class will be set to the `html` element.
- New `useJWTAuth` composable. Make sure to set the base url for request.

```js
import { useRequest, useJWTAuth } from "@baldeweg/ui"

const { config, setAuthHeader } = useRequest()
config.value.baseURL = import.meta.env.VITE_API

const { token, watchToken } = useJWTAuth()

setAuthHeader(token.value)

watchToken()
```

- New `useGCPAuth` composable. Set the firebase config while calling the composable.

```js
import { useGCPAuth } from "../useGCPAuth.js"

const firebaseConfig = {
    apiKey: import.meta.env.VITE_API_KEY,
    authDomain: import.meta.env.VITE_AUTH_DOMAIN,
}

const { login } = useGCPAuth(firebaseConfig)
```

- Remove BDrawer, use BPanel instead

## v0.2.0

- [ui] BModal can be closed with esc key
- [ui] Rename BHorizontalList to BSlider and BHorizontalListItem to BSliderItem
- [ui] Replace `import { request } from '@/api'` with the new composable:

```js
import { useRequest } from "@baldeweg/ui"
import Cookies from "js-cookie"

const { config, setAuthHeader, request } = useRequest()

config.value.baseURL = import.meta.env.VITE_API
setAuthHeader(Cookies.get("token"))
```

- [eslint-config] Recommended lint rules for imports

```js
yarn add eslint-plugin-import -D

// .eslintrc.cjs

plugins: ['import'],
rules: {
  'import/first': 'error',
  'import/order': 'error',
  'import/newline-after-import': ['error', { count: 1 }],
}
```

- [web-demo] Env var `VITE_I18N_FALLBACK_LOCALE` is deprecated and can be removed

## Migrating from @baldeweg/components

- Remove @baldeweg/components
- Install @baldeweg/ui
- For custom `<title>`'s use `useTitle` composable

```js
import { useTitle } from "@baldeweg/ui"

useTitle({ title: "Title" })
```

- Theming needs to be activated

```js
import { useTheme } from "@baldeweg/ui"

useTheme()
```

- Locale needs to be activated

```js
import { useLocale } from "@baldeweg/ui"

useLocale()
```

- BToast does not expose a `show` method
