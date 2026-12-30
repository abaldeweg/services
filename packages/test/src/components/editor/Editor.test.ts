import { mount, flushPromises } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { EditorContent, type Editor } from '@tiptap/vue-3'
import { describe, it, expect } from 'vitest'
import EditorComponent from './Editor.vue'
import en from '@/i18n/locales/en.json'

const i18n = createI18n({ legacy: false, locale: 'en', messages: { en } })

const mountEditor = (modelValue = '') =>
  mount(EditorComponent, {
    props: { modelValue, 'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }) },
    global: { plugins: [i18n] },
  })

let wrapper: ReturnType<typeof mountEditor>

describe('Editor', () => {
  it('renders markdown as bold and italic text', async () => {
    wrapper = mountEditor('Hello **bold** and *italic*')
    await flushPromises()

    expect(wrapper.find('.editor-content strong').text()).toBe('bold')
    expect(wrapper.find('.editor-content em').text()).toBe('italic')
  })

  it('applies bold to a selection and emits markdown', async () => {
    wrapper = mountEditor('Hello')
    await flushPromises()

    const editor = wrapper.findComponent(EditorContent).props('editor') as Editor
    editor.commands.selectAll()
    await wrapper.find('button[aria-label="Bold"]').trigger('click')
    await flushPromises()

    expect(wrapper.find('button[aria-label="Bold"]').attributes('aria-pressed')).toBe('true')
    expect(wrapper.props('modelValue')).toBe('**Hello**')
  })

  it('applies italic to a selection and emits markdown', async () => {
    wrapper = mountEditor('Hello')
    await flushPromises()

    const editor = wrapper.findComponent(EditorContent).props('editor') as Editor
    editor.commands.selectAll()
    await wrapper.find('button[aria-label="Italic"]').trigger('click')
    await flushPromises()

    expect(wrapper.props('modelValue')).toBe('*Hello*')
  })
})
