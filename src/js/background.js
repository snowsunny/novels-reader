import OptionsManager from 'OptionsManager'
import DictionariesManager from 'DictionariesManager'
import UserManager from 'UserManager'
import _find from 'lodash/find'

const isDevelopment = typeof __DEV__ !== 'undefined' && __DEV__
const DEV_RELOAD_ALARM_NAME = 'novels-reader-dev-reload-check'
let latestReloadToken = null

const checkReloadToken = async () => {
  if(!isDevelopment) {
    return
  }

  try {
    const response = await fetch(`${chrome.runtime.getURL('reload-token.json')}?t=${Date.now()}`, { cache: 'no-store' })
    if(!response.ok) {
      return
    }
    const payload = await response.json()
    if(!payload?.token) {
      return
    }

    if(latestReloadToken == null) {
      latestReloadToken = payload.token
      return
    }

    if(latestReloadToken !== payload.token) {
      latestReloadToken = payload.token
      chrome.runtime.reload()
    }
  } catch (error) {
    // development helper: ignore transient file-read/runtime errors
  }
}

const startDevReloadWatcher = () => {
  if(!isDevelopment) {
    return
  }

  chrome.alarms.create(DEV_RELOAD_ALARM_NAME, {
    delayInMinutes: 0.05,
    periodInMinutes: 0.05
  })
  checkReloadToken()
}

if(isDevelopment) {
  chrome.runtime.onMessage.addListener((request) => {
    if(request?.method === 'devReloadExtension') {
      chrome.runtime.reload()
    }
  })

  chrome.alarms.onAlarm.addListener((alarm) => {
    if(alarm.name === DEV_RELOAD_ALARM_NAME) {
      checkReloadToken()
    }
  })

  chrome.runtime.onInstalled.addListener(() => {
    startDevReloadWatcher()
  })

  chrome.runtime.onStartup.addListener(() => {
    startDevReloadWatcher()
  })

  startDevReloadWatcher()
}

chrome.runtime.onConnect.addListener(async (port) => {
  port.onMessage.addListener(async (request) => {
    switch(request.method) {
      case 'getOptions':
        let om = await new OptionsManager()
        port.postMessage(await om.getInitializedData())
        break

      case 'saveDictionary':
        let dm = await new DictionariesManager()
        let um = await new UserManager()

        port.postMessage({
          user: {
            dictionary: um.user.dictionary,
            ignoreRubies: um.user.ignoreRubies
          },
          currentNovelDictionary: await dm.saveDictionary(request.dictionary)
        })
        break

      default:
        port.postMessage(false)
    }
  })
})