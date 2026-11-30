import { defineStore } from 'pinia'

export default defineStore('novel', {
  state: () => ({
    panelState: {
      novelName: '',
      novelId: '',
      domain: '',
      currentUrl: '',
      lineCount: 0,
      isPlaying: false,
      currentLine: null,
      novelDictionaryCount: 0,
      userDictionaryCount: 0
    }
  }),
  actions: {
    setPanelState(panelState) {
      Object.assign(this.panelState, panelState)
    },
    setPlaying(isPlaying) {
      this.panelState.isPlaying = isPlaying
    },
    setCurrentLine(currentLine) {
      this.panelState.currentLine = currentLine
    },
    setPlayback(isPlaying, currentLine = null) {
      this.panelState.isPlaying = isPlaying
      this.panelState.currentLine = currentLine
    }
  }
})
