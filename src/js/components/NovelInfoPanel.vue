<template lang="pug">
  Transition(name="panel" mode="out-in")
    div(v-if="collapsed")
      button(
        class="flex h-12 w-12 cursor-pointer items-center justify-center overflow-hidden rounded-full border-0 bg-[#5f5799] p-2.5 shadow-[0_12px_36px_rgba(15,23,42,0.24)] transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        type="button"
        aria-label="パネルを開く"
        title="パネルを開く"
        @click="collapsed = false"
      )
        img(
          class="h-full w-full object-contain"
          :src="props.logoUrl"
          alt=""
          aria-hidden="true"
        )
    div(v-else)
      section(
        class="box-border block w-[360px] max-w-[calc(100vw-24px)] max-h-[calc(100vh-24px)] overflow-hidden rounded-xl border border-[#dbe3ef] bg-white text-left leading-normal text-[#172033] shadow-[0_12px_36px_rgba(15,23,42,0.24)]"
      )
        header(class="flex items-center justify-between gap-3 border-b border-[#e7edf5] bg-[#f7f9fc] px-[14px] py-3")
          div
            p(class="m-0 text-[9px] font-bold tracking-[0.12em] text-slate-500") NOVELS READER
            h2(class="m-0 max-w-[220px] truncate text-[15px] font-bold text-[#172033]") {{ panelState.novelName || '作品情報' }}
          div(class="flex flex-none gap-[6px]")
            button(
              class="cursor-pointer rounded-md border border-slate-300 bg-white px-[7px] py-[5px] text-center text-xs text-slate-700"
              type="button"
              @click="collapsed = true"
            ) 折りたたむ
            //- button(
            //-   class="cursor-pointer rounded-md border border-slate-300 bg-white px-[7px] py-[5px] text-center text-xs text-slate-700"
            //-   type="button"
            //-   @click="$emit('close')"
            //- ) 閉じる

        div(class="max-h-[calc(100vh-90px)] overflow-y-auto px-[14px] pb-[14px] pt-3")
          dl(class="m-0 [&>div]:m-0 [&>div]:grid [&>div]:grid-cols-[88px_minmax(0,1fr)] [&>div]:gap-2 [&>div]:border-b [&>div]:border-[#edf2f7] [&>div]:py-[7px] [&_dt]:text-xs [&_dt]:font-bold [&_dt]:text-slate-500 [&_dd]:m-0 [&_dd]:min-w-0 [&_dd]:text-xs [&_dd]:text-slate-800 [&_dd]:[overflow-wrap:anywhere]")
            div
              dt ドメイン
              dd {{ panelState.domain }}
            div
              dt 作品ID
              dd {{ panelState.novelId }}
            div
              dt 現在のURL
              dd(class="max-h-[72px] overflow-y-auto") {{ panelState.currentUrl }}
            div
              dt 本文行数
              dd {{ panelState.lineCount }}
            div
              dt 再生状態
              dd
                span(
                  class="mr-[5px] inline-block h-2 w-2 rounded-full"
                  :class="panelState.isPlaying ? 'bg-green-500 shadow-[0_0_0_3px_#dcfce7]' : 'bg-slate-400'"
                )
                |  {{ panelState.isPlaying ? '再生中' : '停止中' }}
            div
              dt 現在行
              dd {{ panelState.currentLine === null ? '-' : panelState.currentLine + 1 }}
            div
              dt 辞書
              dd 作品別 {{ panelState.novelDictionaryCount }}件 / ユーザー {{ panelState.userDictionaryCount }}件

          button(
            class="mt-3 w-full cursor-pointer rounded-md bg-red-600 px-3 py-[9px] text-center text-xs font-bold text-white"
            v-if="panelState.isPlaying"
            type="button"
            @click="$emit('stop')"
          ) 再生を停止
</template>

<script setup>
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import useNovelStore from 'stores/novel'

const collapsed = ref(false)
const props = defineProps({
  logoUrl: {
    type: String,
    required: true
  }
})
const novelStore = useNovelStore()
const { panelState } = storeToRefs(novelStore)

defineEmits(['close', 'stop'])
</script>
