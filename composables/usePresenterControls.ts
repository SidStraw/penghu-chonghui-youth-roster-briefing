import { slidesTitle } from '@slidev/client'
import { computed, ref } from 'vue'

type ControlMessage =
  | { type: 'hidden'; hiddenSlides: number[]; sourceId: string; ts: number; seq: number }
  | { type: 'blank'; blanked: boolean; sourceId: string; ts: number; seq: number }
  | { type: 'request-blank'; sourceId: string; ts: number; seq: number }

const HIDDEN_STORAGE_KEY = `slidev-hidden-slides:${slidesTitle}`
const BLANK_SIGNAL_KEY = `slidev-blank-signal:${slidesTitle}`
const CHANNEL_NAME = `slidev-presenter-controls:${slidesTitle}`

const tabId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
let seq = 0
let initialized = false
let channel: BroadcastChannel | null = null
let isPresenterTab = false

function loadHiddenSlides(): number[] {
  if (typeof window === 'undefined')
    return []
  try {
    const raw = window.localStorage.getItem(HIDDEN_STORAGE_KEY)
    if (!raw)
      return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed))
      return []
    return Array.from(new Set(parsed.map(n => Number(n)).filter(n => Number.isInteger(n) && n > 0))).sort((a, b) => a - b)
  }
  catch {
    return []
  }
}

function saveHiddenSlides(list: number[]) {
  if (typeof window === 'undefined')
    return
  try {
    window.localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify(list))
  }
  catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

const hiddenSlides = ref<number[]>(loadHiddenSlides())
const isScreenBlanked = ref(false)
const lastHandledKeys = new Set<string>()

function rememberMessageKey(key: string): boolean {
  if (lastHandledKeys.has(key))
    return false
  lastHandledKeys.add(key)
  if (lastHandledKeys.size > 100) {
    const first = lastHandledKeys.values().next().value
    if (first)
      lastHandledKeys.delete(first)
  }
  return true
}

function postMessage(msg: Omit<ControlMessage, 'sourceId' | 'ts' | 'seq'>, signalStorage = false) {
  seq += 1
  const payload = {
    ...msg,
    sourceId: tabId,
    ts: Date.now(),
    seq,
  } as ControlMessage

  try {
    channel?.postMessage(payload)
  }
  catch {
    // Ignore BroadcastChannel errors.
  }

  if (signalStorage && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BLANK_SIGNAL_KEY, JSON.stringify(payload))
    }
    catch {
      // Ignore storage restrictions.
    }
  }
}

function handleIncoming(msg: Partial<ControlMessage> | null | undefined) {
  if (!msg || !msg.type || !msg.sourceId || msg.sourceId === tabId)
    return
  const key = `${msg.sourceId}:${msg.seq ?? 0}:${msg.ts ?? 0}`
  if (!rememberMessageKey(key))
    return

  if (msg.type === 'hidden' && Array.isArray(msg.hiddenSlides)) {
    const cleaned = Array.from(
      new Set(msg.hiddenSlides.map(n => Number(n)).filter(n => Number.isInteger(n) && n > 0)),
    ).sort((a, b) => a - b)
    hiddenSlides.value = cleaned
    return
  }

  if (msg.type === 'blank' && typeof msg.blanked === 'boolean') {
    isScreenBlanked.value = msg.blanked
    return
  }

  if (msg.type === 'request-blank' && isPresenterTab && isScreenBlanked.value) {
    postMessage({ type: 'blank', blanked: true }, true)
  }
}

export function initPresenterControls(isPresenterGetter: () => boolean) {
  if (typeof window === 'undefined')
    return

  isPresenterTab = isPresenterGetter()

  if (initialized)
    return
  initialized = true

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_NAME)
      channel.addEventListener('message', (event: MessageEvent<ControlMessage>) => {
        isPresenterTab = isPresenterGetter()
        handleIncoming(event.data)
      })
    }
  }
  catch {
    channel = null
  }

  window.addEventListener('storage', (event: StorageEvent) => {
    isPresenterTab = isPresenterGetter()
    if (event.key === HIDDEN_STORAGE_KEY) {
      hiddenSlides.value = loadHiddenSlides()
      return
    }
    if (event.key === BLANK_SIGNAL_KEY && event.newValue) {
      try {
        handleIncoming(JSON.parse(event.newValue) as ControlMessage)
      }
      catch {
        // Ignore malformed signal.
      }
    }
  })

  if (!isPresenterGetter()) {
    // Ask any currently active presenter tab whether screen blanking is currently on.
    // On a fresh browser reopen with no blanked presenter, this stays false.
    postMessage({ type: 'request-blank' }, false)
  }
}

export function usePresenterControls() {
  const hiddenSet = computed(() => new Set(hiddenSlides.value))

  function isSlideHidden(no: number): boolean {
    return hiddenSet.value.has(no)
  }

  function setHiddenList(nextList: number[]) {
    const cleaned = Array.from(new Set(nextList)).sort((a, b) => a - b)
    hiddenSlides.value = cleaned
    saveHiddenSlides(cleaned)
    postMessage({ type: 'hidden', hiddenSlides: cleaned }, false)
  }

  function toggleSlideHidden(no: number, totalSlides: number): boolean {
    if (hiddenSet.value.has(no)) {
      setHiddenList(hiddenSlides.value.filter(n => n !== no))
      return false
    }
    // Always keep at least one visible slide so navigation never gets stuck.
    if (hiddenSlides.value.length >= Math.max(totalSlides - 1, 0))
      return false
    setHiddenList([...hiddenSlides.value, no])
    return true
  }

  function showAllSlides() {
    if (hiddenSlides.value.length === 0)
      return
    setHiddenList([])
  }

  function setBlankScreen(value: boolean) {
    isScreenBlanked.value = value
    postMessage({ type: 'blank', blanked: value }, true)
  }

  function toggleBlankScreen() {
    setBlankScreen(!isScreenBlanked.value)
  }

  function findNextVisibleSlide(from: number, totalSlides: number, direction: 1 | -1): number | null {
    let cursor = from + direction
    while (cursor >= 1 && cursor <= totalSlides) {
      if (!hiddenSet.value.has(cursor))
        return cursor
      cursor += direction
    }
    return null
  }

  return {
    hiddenSlides,
    hiddenSet,
    isScreenBlanked,
    isSlideHidden,
    toggleSlideHidden,
    showAllSlides,
    setBlankScreen,
    toggleBlankScreen,
    findNextVisibleSlide,
  }
}
