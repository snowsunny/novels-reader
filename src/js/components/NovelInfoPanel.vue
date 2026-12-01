<template lang="pug">
  section(
    class="box-border block max-w-[calc(100vw-24px)] max-h-[calc(100vh-24px)] overflow-hidden rounded-xl border border-[#dbe3ef] bg-white text-left leading-normal text-[#172033] shadow-[0_12px_36px_rgba(15,23,42,0.24)]"
    :class="collapsed ? 'w-[320px]' : 'w-[360px]'"
  )
    header(class="flex items-center justify-between gap-3 border-b border-[#e7edf5] bg-[#f7f9fc] px-[14px] py-3")
      div
        p(class="m-0 text-[9px] font-bold tracking-[0.12em] text-slate-500") NOVELS READER
        h2(class="m-0 max-w-[220px] truncate text-[15px] font-bold text-[#172033]") {{ novelName || '作品情報' }}
      div(class="flex flex-none gap-[6px]")
        button(
          class="cursor-pointer rounded-md border border-slate-300 bg-white px-[7px] py-[5px] text-center text-xs text-slate-700"
          type="button"
          @click="collapsed = !collapsed"
        ) {{ collapsed ? '開く' : '折りたたむ' }}
        //- button(
        //-   class="cursor-pointer rounded-md border border-slate-300 bg-white px-[7px] py-[5px] text-center text-xs text-slate-700"
        //-   type="button"
        //-   @click="$emit('close')"
        //- ) 閉じる

    div(class="max-h-[calc(100vh-90px)] overflow-y-auto px-[14px] pb-[14px] pt-3" v-if="!collapsed")
      dl(class="m-0 [&>div]:m-0 [&>div]:grid [&>div]:grid-cols-[88px_minmax(0,1fr)] [&>div]:gap-2 [&>div]:border-b [&>div]:border-[#edf2f7] [&>div]:py-[7px] [&_dt]:text-xs [&_dt]:font-bold [&_dt]:text-slate-500 [&_dd]:m-0 [&_dd]:min-w-0 [&_dd]:text-xs [&_dd]:text-slate-800 [&_dd]:[overflow-wrap:anywhere]")
        div
          dt ドメイン
          dd {{ domain }}
        div
          dt 作品ID
          dd {{ novelId }}
        div
          dt 現在のURL
          dd(class="max-h-[72px] overflow-y-auto") {{ currentUrl }}
        div
          dt 本文行数
          dd {{ lineCount }}
        div
          dt 再生状態
          dd
            span(
              class="mr-[5px] inline-block h-2 w-2 rounded-full"
              :class="isPlaying ? 'bg-green-500 shadow-[0_0_0_3px_#dcfce7]' : 'bg-slate-400'"
            )
            |  {{ isPlaying ? '再生中' : '停止中' }}
        div
          dt 現在行
          dd {{ currentLine === null ? '-' : currentLine + 1 }}
        div
          dt 辞書
          dd 作品別 {{ novelDictionaryCount }}件 / ユーザー {{ userDictionaryCount }}件

      button(
        class="mt-3 w-full cursor-pointer rounded-md bg-red-600 px-3 py-[9px] text-center text-xs font-bold text-white"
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
});
</script>
