import _orderBy from 'lodash/orderBy'
import Roudokuka from 'roudokuka'
import pageAnalyzer from 'pageAnalyzer'
import initializeHead from 'initializer/head'
import DictionariesManager from 'DictionariesManager'
import { mountNovelInfoPanel } from 'components/NovelInfoPanelMount'
import { createPinia } from 'pinia'
import useNovelStore from 'stores/novel'

// global variables
let options = null
let dataForRubies = null
let linesInfo = []
let voices = null
let analyzer = null
let dm = null
let roudokuka = null
const pinia = createPinia()
const novelStore = useNovelStore(pinia)
let shouldContinueReading = false
let activeUtteranceIndex = null

const getLinesInfo = ($lineElements) => {
  let data = []
  $lineElements.each((index, lineElement) => {
    let $lineElement = $(lineElement)
    data.push({
      text: analyzer.checkIncludeRuby($lineElement.html()) ? $lineElement.data().readText : $lineElement.text(),
      element: $lineElement
    })
  })
  return data
}

const cleanLinesInfoAndRemovePlayButton = (linesInfo) => {
  return linesInfo.filter(lineInfo => {
    if(lineInfo.text) {
      return true
    } else {
      lineInfo.element.find('.controll-button, .play').remove()
      return false
    }
  }).map((lineInfo, index) => {
    lineInfo.element.find('.controll-button, .play').attr('data-index', index)
    return lineInfo
  })
}

const lineHighlight = (lineElement) => {
  lineElement.addClass('highlight')
}

const lineUnHighlight = () => {
  analyzer.module.highlightElements.removeClass('highlight')
}

const connectPort = chrome.runtime.connect({name: 'novels-reader'})
const postMessage = data => {
  return new Promise(resolve => {
    const callback = response => {
      connectPort.onMessage.removeListener(callback)
      resolve(response)
    }
    connectPort.onMessage.addListener(callback)
    connectPort.postMessage(data)
  })
}

const initializeData = async () => {
  let roudokukaForGetVoicesData = new Roudokuka([''])
  await roudokukaForGetVoicesData.onReady().then(() => {
    voices = roudokukaForGetVoicesData.voices
  })

  dm = await new DictionariesManager()

  if(/file:\/\/|pages-for-novels-reader/.test(window.location.href)) {
    analyzer = await new pageAnalyzer('localFile')
  } else {
    analyzer = await new pageAnalyzer(window.location.hostname)
  }
  let findDictionaryOption = {id: analyzer.module.novelId, domain: analyzer.domain}

  options = await postMessage({method: 'getOptions', key: 'options'})
  dataForRubies = await postMessage({
    method: 'saveDictionary',
    dictionary: {
      ...findDictionaryOption,
      name: analyzer.module.novelName
    }
  })

  for(let key in analyzer.module.readElements) {
    if(options.readSections[key] && analyzer.module.readElements[key].length) {
      let filteredElements = analyzer.module.readElements[key].filter((index, element) => {
        return /\S/gi.test($(element).text())
      })
      analyzer.setPlayButtonElementsAndSetRubyData(filteredElements, dataForRubies)
      linesInfo = linesInfo.concat(getLinesInfo(filteredElements))
    }
  }
  dataForRubies = await postMessage({
    method: 'saveDictionary',
    dictionary: {
      ...findDictionaryOption,
      raw: options.autoSaveDictionary ? analyzer.getDictionaryTextOfCurrentNovelPage() : ''
    }
  })
}

initializeData().then(() => {
  initializeHead(options)

  let userRubies = dataForRubies.user?.dictionary ? _orderBy(dm.getRubies(dataForRubies.user.dictionary), [r => r.rb.length], ['desc']) : false
  if(userRubies.length) {
    linesInfo.forEach((lineInfo) => {
      userRubies.forEach((ruby) => {
        if(!analyzer.checkIgnoreRubiesTest(ruby, dataForRubies)) {
          lineInfo.text = lineInfo.text.trim().replace(RegExp(ruby.rb, 'gi'), ruby.rt)
        }
      })
    })
    linesInfo = cleanLinesInfoAndRemovePlayButton(linesInfo)
  }

  let novelRubies = dm.getRubies(dataForRubies.currentNovelDictionary.raw)
  novelRubies = novelRubies.length ? _orderBy(novelRubies, [r => r.rb.length], ['desc']) : false
  if(novelRubies.length) {
    linesInfo.forEach((lineInfo) => {
      novelRubies.forEach((ruby) => {
        if(!analyzer.checkIgnoreRubiesTest(ruby, dataForRubies)) {
          lineInfo.text = lineInfo.text.trim().replace(RegExp(ruby.rb, 'gi'), ruby.rt)
        }
      })
    })
    linesInfo = cleanLinesInfoAndRemovePlayButton(linesInfo)
  }

  let roudokukaOptions = {}
  if(options.voice.rate != undefined && options.voice.rate != '') {
    roudokukaOptions.rate = Number(options.voice.rate)
  }
  if(options.voice.pitch != undefined && options.voice.pitch != '') {
    roudokukaOptions.pitch = Number(options.voice.pitch)
  }
  if(options.voice.volume != undefined && options.voice.volume != '') {
    roudokukaOptions.volume = Number(options.voice.volume)
  }
  if(options.voice.typeIndex != undefined && options.voice.typeIndex != -1) {
    roudokukaOptions.voice = voices[options.voice.typeIndex]
  }
  roudokukaOptions.onstart = () => {
    const startedIndex = Number(activeUtteranceIndex ?? 0)
    activeUtteranceIndex = startedIndex
    novelStore.setPlayback(true, startedIndex)
  }
  roudokukaOptions.onerror = (e) => {
    // speechSynthesis.cancel() に伴う中断は通常フローなので停止扱いにしない
    if(e?.error === 'canceled' || e?.error === 'interrupted') {
      return
    }
    shouldContinueReading = false
    novelStore.setPlayback(false, activeUtteranceIndex)
  }
  roudokukaOptions.onend = (e, lineInfo) => {
    if(!shouldContinueReading) {
      return
    }

    const completedIndex = Number(lineInfo?.index ?? activeUtteranceIndex)
    if(linesInfo[completedIndex + 1]) {
      const nextLineIndex = completedIndex + 1
      activeUtteranceIndex = nextLineIndex
      novelStore.setCurrentLine(nextLineIndex)
      lineUnHighlight()
      lineHighlight(linesInfo[nextLineIndex].element)
      if(options.highlight.autoScroll) {
        $('html, body').scrollTop(linesInfo[nextLineIndex].element.offset().top - window.innerHeight / 2 + linesInfo[nextLineIndex].element.height() / 2)
      }
    } else {
      activeUtteranceIndex = completedIndex
      novelStore.setCurrentLine(completedIndex)
      lineUnHighlight()
    }
  }
  roudokukaOptions.onLibrettoEnd = () => {
    shouldContinueReading = false
    novelStore.setPlayback(false, null)
    lineUnHighlight()
    if(options.autoMoveNext) {
      analyzer.module.goToNext()
    }
  }

  roudokuka = new Roudokuka(linesInfo, roudokukaOptions)

  const stopReading = () => {
    shouldContinueReading = false
    roudokuka.stop()
    if(roudokuka.libretto) {
      roudokuka.libretto.curentLineIndex = -1
    }
    lineUnHighlight()
    novelStore.setPlayback(false, null)
  }

  novelStore.setPanelState({
    novelName: analyzer.module.novelName || '',
    novelId: analyzer.module.novelId || '',
    domain: analyzer.domain,
    currentUrl: window.location.href,
    lineCount: linesInfo.length,
    isPlaying: false,
    currentLine: null,
    novelDictionaryCount: dm.getRubies(dataForRubies.currentNovelDictionary.raw).length,
    userDictionaryCount: dm.getRubies(dataForRubies.user?.dictionary || '').length
  })
  mountNovelInfoPanel(novelStore, stopReading)

  roudokuka.onReady().then(() => {
    if(options.autoPlay) {
      shouldContinueReading = true
      activeUtteranceIndex = 0
      lineHighlight(linesInfo[0].element)
      roudokuka.start(0)
      novelStore.setCurrentLine(0)
    }
  })

  $('.controll-button.play').on('click', (e) => {
    let targetPlayButton = $(e.currentTarget)
    const startIndex = Number(targetPlayButton.data().index)
    shouldContinueReading = true
    activeUtteranceIndex = startIndex
    lineUnHighlight()
    lineHighlight(targetPlayButton.parent())
    roudokuka.start(startIndex)
    novelStore.setCurrentLine(startIndex)
  })

  $('body').append($(`<div class='controll-button stop'><i class='fa fa-stop-circle' aria-hidden='true'></div>`).click(stopReading))
})