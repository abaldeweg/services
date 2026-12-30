import { createUi } from '@baldeweg/ui'
import i18n from './i18n/index.js'
import '@baldeweg/ui/styles'
import './assets/main.css'
import { createHead } from '@unhead/vue/client'
import nuxtUi from '@nuxt/ui/vue-plugin'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'

const ui = createUi()
const app = createApp(App)
const head = createHead({
  init: [
    {
      title: 'Home',
      titleTemplate: '%s - test',
      htmlAttrs: { lang: navigator.language }
    },
  ]
})

app.use(ui)
app.use(nuxtUi)
app.use(i18n)
app.use(router)
app.use(head)

app.mount('#app')
