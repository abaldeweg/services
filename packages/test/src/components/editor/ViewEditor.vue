<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import Bold from '@tiptap/extension-bold'
import Italic from '@tiptap/extension-italic'
import History from '@tiptap/extension-history'
import { Markdown } from '@tiptap/markdown'

const model = defineModel<string>({ default: '' })

const { t } = useI18n()

const editor = useEditor({
    contentType: 'markdown',
    extensions: [Document, Paragraph, Text, Bold, Italic, History, Markdown],
    content: model.value,
    editorProps: {
        attributes: {
            'aria-label': t('text_editor'),
            'aria-multiline': 'true',
            role: 'textbox',
            class: 'editor-content',
        },
    },
    onUpdate: ({ editor }) => {
        model.value = editor.getMarkdown()
    },
})

watch(model, (value) => {
    if (editor.value && value !== editor.value.getMarkdown()) {
        editor.value.commands.setContent(value, { contentType: 'markdown' })
    }
})

onBeforeUnmount(() => {
    editor.value?.destroy()
})
</script>

<template>
    <div class="tiptap-editor">
        <div class="toolbar" role="toolbar" :aria-label="$t('text_formatting')">
            <button
                type="button"
                :aria-label="$t('bold')"
                :aria-pressed="editor?.isActive('bold') ?? false"
                @click="editor?.chain().focus().toggleBold().run()"
            >
                <strong>B</strong>
            </button>
            <button
                type="button"
                :aria-label="$t('italic')"
                :aria-pressed="editor?.isActive('italic') ?? false"
                @click="editor?.chain().focus().toggleItalic().run()"
            >
                <em>I</em>
            </button>
        </div>
        <EditorContent v-if="editor" :editor="editor" />
    </div>
</template>

<style scoped>
.tiptap-editor :deep(.editor-content) {
    min-height: 8rem;
    border: 1px solid currentColor;
}

.toolbar button[aria-pressed='true'] {
    background: color-mix(in srgb, currentColor 20%, transparent);
}
</style>
