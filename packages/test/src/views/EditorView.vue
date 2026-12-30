<script setup lang="ts">
    import Editor from '@/components/editor/Editor.vue'
    import { ref } from 'vue'
    import { useI18n } from 'vue-i18n'
    import { useHead } from '@unhead/vue'

    const { t } = useI18n()

    const markdown = ref('')

    useHead({
        title: 'Editor',
    })
</script>

<template>
    <BContainer size="m">
        <Editor v-model="markdown" />
        <h2>{{ t('markdown') }}</h2>
        <pre>{{ markdown }}</pre>
    </BContainer>
</template>
