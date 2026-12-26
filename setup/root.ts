import { slidesTitle, useNav } from '@slidev/client'
import { watch } from 'vue'
import { initPresenterControls, usePresenterControls } from '../composables/usePresenterControls'

interface SyncMessage {
  sourceId: string
  role: 'presenter' | 'viewer'
  page: number
  clicks: number
  ts: number
  seq: number
}

interface SyncDirections {
  viewerSend: boolean
  viewerReceive: boolean
  presenterSend: boolean
  presenterReceive: boolean
}

const DEFAULT_SYNC_DIRECTIONS: SyncDirections = {
  viewerSend: true,
  viewerReceive: true,
  presenterSend: true,
  presenterReceive: true,
}

const TRUST_ORIGINS = ['localhost', '127.0.0.1']

function readSyncDirections(): SyncDirections {
  try {
    const raw = window.localStorage.getItem('slidev-sync-directions')
    if (!raw)
      return DEFAULT_SYNC_DIRECTIONS
    const parsed = JSON.parse(raw) as Partial<SyncDirections>
    return {
      viewerSend: parsed.viewerSend ?? true,
      viewerReceive: parsed.viewerReceive ?? true,
      presenterSend: parsed.presenterSend ?? true,
      presenterReceive: parsed.presenterReceive ?? true,
    }
  }
  catch {
    return DEFAULT_SYNC_DIRECTIONS
  }
}

function makeTabId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export default function setupRoot() {
  if (typeof window === 'undefined')
    return

  const {
    clicksContext,
    currentSlideNo,
    go,
    hasPrimarySlide,
    isNotesViewer,
    isPresenter,
    isPrintMode,
    router,
    slides,
    total,
  } = useNav()

  initPresenterControls(() => isPresenter.value)
  const { findNextVisibleSlide, isSlideHidden, toggleBlankScreen } = usePresenterControls()

  const tabId = makeTabId()
  const channelName = `slidev-presenter-sync:${slidesTitle}`
  const storageKey = `slidev-presenter-sync-state:${slidesTitle}`
  let seq = 0
  let lastHandledKey = ''
  let lastBroadcastKey = ''
  let isApplyingRemote = false
  let applyingTimer: ReturnType<typeof setTimeout> | undefined

  let channel: BroadcastChannel | null = null
  try {
    if (typeof BroadcastChannel !== 'undefined')
      channel = new BroadcastChannel(channelName)
  }
  catch {
    channel = null
  }

  function resolveSlidePath(pageNo: number, presenter: boolean): string {
    const target = slides.value.find(s => s.no === pageNo)
    const slug = target?.meta?.slide?.frontmatter?.routeAlias ?? pageNo
    return presenter ? `/presenter/${slug}` : `/${slug}`
  }

  function isTrustedHost(): boolean {
    const host = window.location.host.split(':')[0]
    return TRUST_ORIGINS.includes(host)
  }

  function broadcastState() {
    if (isApplyingRemote || isNotesViewer.value || isPrintMode.value)
      return
    if (!hasPrimarySlide.value)
      return

    const dirs = readSyncDirections()
    const role: SyncMessage['role'] = isPresenter.value ? 'presenter' : 'viewer'
    const shouldSend = role === 'presenter' ? dirs.presenterSend : dirs.viewerSend
    if (!shouldSend)
      return
    if (role === 'viewer' && !isTrustedHost())
      return

    const page = Number(currentSlideNo.value)
    if (isSlideHidden(page))
      return
    const clicks = Number(clicksContext.value.current || 0)
    const dedupeKey = `${role}:${page}:${clicks}`
    if (dedupeKey === lastBroadcastKey)
      return
    lastBroadcastKey = dedupeKey

    seq += 1
    const payload: SyncMessage = {
      sourceId: tabId,
      role,
      page,
      clicks,
      ts: Date.now(),
      seq,
    }

    try {
      channel?.postMessage(payload)
    }
    catch {
      // Ignore BroadcastChannel errors; localStorage fallback below handles delivery.
    }

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(payload))
    }
    catch {
      // Ignore storage quota or private-mode restrictions.
    }
  }

  function applyRemoteMessage(msg: Partial<SyncMessage> | null | undefined) {
    if (!msg || typeof msg.page !== 'number' || !msg.sourceId || !msg.role)
      return
    if (msg.sourceId === tabId)
      return

    const messageKey = `${msg.sourceId}:${msg.seq ?? 0}:${msg.ts ?? 0}`
    if (messageKey === lastHandledKey)
      return
    lastHandledKey = messageKey

    if (!hasPrimarySlide.value || isPrintMode.value || isNotesViewer.value)
      return

    const myRole: SyncMessage['role'] = isPresenter.value ? 'presenter' : 'viewer'
    if (msg.role === myRole)
      return

    const dirs = readSyncDirections()
    const shouldReceive = myRole === 'presenter' ? dirs.presenterReceive : dirs.viewerReceive
    if (!shouldReceive)
      return

    const targetPage = Number(msg.page)
    const targetClicks = Number(msg.clicks || 0)
    if (
      targetPage === Number(currentSlideNo.value)
      && targetClicks === Number(clicksContext.value.current || 0)
    ) {
      return
    }

    if (applyingTimer)
      clearTimeout(applyingTimer)
    isApplyingRemote = true
    lastBroadcastKey = `${myRole}:${targetPage}:${targetClicks}`

    const targetPath = resolveSlidePath(targetPage, isPresenter.value)
    const nextQuery: Record<string, any> = {
      ...router.currentRoute.value.query,
    }
    if (targetClicks > 0)
      nextQuery.clicks = String(targetClicks)
    else
      delete nextQuery.clicks

    void router.replace({
      path: targetPath,
      query: nextQuery,
    }).finally(() => {
      applyingTimer = setTimeout(() => {
        isApplyingRemote = false
      }, 60)
    })
  }

  channel?.addEventListener('message', (event: MessageEvent<SyncMessage>) => {
    applyRemoteMessage(event.data)
  })

  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key !== storageKey || !event.newValue)
      return
    try {
      const parsed = JSON.parse(event.newValue) as SyncMessage
      applyRemoteMessage(parsed)
    }
    catch {
      // Ignore malformed payloads.
    }
  })

  function isEditableElement(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement))
      return false
    const tag = target.tagName
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
  }

  window.addEventListener('keydown', (event: KeyboardEvent) => {
    if (isPrintMode.value || isNotesViewer.value || !hasPrimarySlide.value)
      return
    if (event.metaKey || event.ctrlKey || event.altKey)
      return
    if (isEditableElement(event.target))
      return

    if (event.key === 'b' || event.key === 'B') {
      event.preventDefault()
      event.stopPropagation()
      toggleBlankScreen()
      return
    }

    const totalSlides = Number(total.value)
    const current = Number(currentSlideNo.value)

    if ((event.key === 'ArrowRight' || event.key === 'PageDown' || (event.key === ' ' && !event.shiftKey))
      && clicksContext.value.current >= clicksContext.value.total) {
      const nextRaw = current + 1
      if (nextRaw <= totalSlides && isSlideHidden(nextRaw)) {
        event.preventDefault()
        event.stopPropagation()
        const target = findNextVisibleSlide(current, totalSlides, 1)
        if (target !== null)
          void go(target)
      }
      return
    }

    if ((event.key === 'ArrowLeft' || event.key === 'PageUp' || (event.key === ' ' && event.shiftKey))
      && clicksContext.value.current <= clicksContext.value.clicksStart) {
      const prevRaw = current - 1
      if (prevRaw >= 1 && isSlideHidden(prevRaw)) {
        event.preventDefault()
        event.stopPropagation()
        const target = findNextVisibleSlide(current, totalSlides, -1)
        if (target !== null)
          void go(target)
      }
    }
  }, true)

  router.afterEach(() => {
    broadcastState()
  })

  watch(
    () => [currentSlideNo.value, clicksContext.value.current, isPresenter.value],
    () => {
      broadcastState()
    },
  )
}
