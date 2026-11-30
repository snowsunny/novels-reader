<template lang="pug">
  section.novel-info-panel(:class="{ collapsed }")
    header.novel-info-header
      div
        p.novel-info-eyebrow NOVELS READER
        h2 {{ novelName || '作品情報' }}
      div.novel-info-actions
        button(type="button" @click="collapsed = !collapsed") {{ collapsed ? '開く' : '折りたたむ' }}
        button(type="button" @click="$emit('close')") 閉じる

    div.novel-info-content(v-if="!collapsed")
      dl
        div
          dt ドメイン
          dd {{ domain }}
        div
          dt 作品ID
          dd {{ novelId }}
        div
          dt 現在のURL
          dd.url {{ currentUrl }}
        div
          dt 本文行数
          dd {{ lineCount }}
        div
          dt 再生状態
          dd
            span.status-dot(:class="{ active: isPlaying }")
            |  {{ isPlaying ? '再生中' : '停止中' }}
        div
          dt 現在行
          dd {{ currentLine === null ? '-' : currentLine + 1 }}
        div
          dt 辞書
          dd 作品別 {{ novelDictionaryCount }}件 / ユーザー {{ userDictionaryCount }}件

      button.stop-button(
        v-if="isPlaying"
        type="button"
        @click="$emit('stop')"
      ) 再生を停止
</template>

<script setup>
import { ref } from 'vue'

const collapsed = ref(false)

defineEmits(['close', 'stop'])
defineProps({
  novelName: { type: String, default: '' },
  novelId: { type: [String, Number], default: '' },
  domain: { type: String, default: '' },
  currentUrl: { type: String, default: '' },
  lineCount: { type: Number, default: 0 },
  isPlaying: { type: Boolean, default: false },
  currentLine: { type: Number, default: null },
  novelDictionaryCount: { type: Number, default: 0 },
  userDictionaryCount: { type: Number, default: 0 }
})
</script>
