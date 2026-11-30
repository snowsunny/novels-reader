import { createApp, h } from 'vue'
import NovelInfoPanel from 'components/NovelInfoPanel.vue'
import panelStyles from '../../sass/novel-info-panel.sass'

let hostElement = null
let app = null

export const mountNovelInfoPanel = (panelStore, onStop) => {
  if(hostElement) {
    return panelStore
  }

  hostElement = document.createElement('div')
  hostElement.id = 'novels-reader-info-panel-host'
  hostElement.style.cssText = `
    position: fixed;
    right: 12px;
    bottom: 12px;
    z-index: 2147483647;
    background: #ffffff;
    border-radius: 12px;
    padding: 0;
    filter: drop-shadow(0 4px 8px rgba(15, 23, 42, 0.28));
  `
  document.body.append(hostElement)

  const shadow = hostElement.attachShadow({ mode: 'open' })
  const mountPoint = document.createElement('div')
  shadow.append(mountPoint)

  const style = document.createElement('style')
  style.textContent = panelStyles
  shadow.append(style)

  app = createApp({
    render() {
      return h(NovelInfoPanel, {
        ...panelStore.panelState,
        onClose: () => {
          app?.unmount()
          hostElement?.remove()
          app = null
          hostElement = null
        },
        onStop
      })
    }
  })
  app.mount(mountPoint)

  return panelStore
}
