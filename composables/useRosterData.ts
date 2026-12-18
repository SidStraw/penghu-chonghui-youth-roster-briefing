import { ref } from 'vue'

export interface RosterSummary {
  totalRegistered: number
  formalCount: number
  pendingContactCount: number
  interviewedCount: number
  deferredCount: number
  conversionRate: number
  totalTemples: number
  activeTemples: number
  formalVolunteersCount: number
  assignedVolunteersCount: number
  unassignedVolunteersCount: number
  groupingRate: number
  coreCount: number
  coreTargetMin: number
  coreTargetMax: number
  coreAchievementRate: number
  reserveCount: number
}

export interface RosterPayload {
  meta: {
    title: string
    generatedAt: string
    sourceMode: string
  }
  summary: RosterSummary
  sectors: Array<{
    key: string
    total: number
    formal: number
    pendingContact: number
    interviewed: number
    deferred: number
  }>
  temples: Array<{
    temple: string
    total: number
    formal: number
    pending: number
  }>
  functionalGroups: Array<{ group: string; formal: number }>
  classes: Array<{ name: string; formal: number; total: number }>
  titles: Array<{ name: string; formal: number; total: number }>
  cadreTiers: Array<{ tier: string; formal: number }>
  deidentifiedRows: Array<{
    status: string
    identity: string
    sector: string
    temple: string
    studyClass: string
    title: string
    functionalGroup: string
    cadreTier: string
  }>
}

const FALLBACK_DATA: RosterPayload = {
  meta: { title: '澎湖崇慧青少年志工隊', generatedAt: '2026-12-18', sourceMode: 'snapshot' },
  summary: {
    totalRegistered: 13,
    formalCount: 7,
    pendingContactCount: 4,
    interviewedCount: 1,
    deferredCount: 1,
    conversionRate: 0.5385,
    totalTemples: 7,
    activeTemples: 2,
    formalVolunteersCount: 6,
    assignedVolunteersCount: 3,
    unassignedVolunteersCount: 3,
    groupingRate: 0.5,
    coreCount: 1,
    coreTargetMin: 3,
    coreTargetMax: 5,
    coreAchievementRate: 0.3333,
    reserveCount: 2,
  },
  sectors: [
    { key: '社會界', total: 10, formal: 6, pendingContact: 3, interviewed: 0, deferred: 1 },
    { key: '學界', total: 1, formal: 0, pendingContact: 1, interviewed: 0, deferred: 0 },
    { key: '青少年界', total: 2, formal: 1, pendingContact: 0, interviewed: 1, deferred: 0 },
  ],
  temples: [
    { temple: '宏禮壇', total: 9, formal: 5, pending: 3 },
    { temple: '宏德壇', total: 4, formal: 2, pending: 2 },
    { temple: '崇慧佛院', total: 0, formal: 0, pending: 0 },
    { temple: '光明壇', total: 0, formal: 0, pending: 0 },
    { temple: '宏道壇', total: 0, formal: 0, pending: 0 },
    { temple: '宏義壇', total: 0, formal: 0, pending: 0 },
    { temple: '宏智壇', total: 0, formal: 0, pending: 0 },
  ],
  functionalGroups: [
    { group: '道務組', formal: 1 },
    { group: '成全組', formal: 0 },
    { group: '行政總務組', formal: 2 },
    { group: '影音紀錄組', formal: 0 },
  ],
  classes: [
    { name: '講師班', formal: 2, total: 2 },
    { name: '考核', formal: 1, total: 1 },
    { name: '培德', formal: 1, total: 2 },
    { name: '新民', formal: 1, total: 1 },
    { name: '青少年班', formal: 1, total: 2 },
    { name: '尚未參班', formal: 1, total: 3 },
  ],
  titles: [
    { name: '道親', formal: 3, total: 7 },
    { name: '講師', formal: 2, total: 3 },
    { name: '壇主', formal: 1, total: 2 },
    { name: '講員', formal: 1, total: 1 },
  ],
  cadreTiers: [
    { tier: '核心策劃', formal: 1 },
    { tier: '儲備核心', formal: 2 },
    { tier: '執行支援', formal: 3 },
    { tier: '學員（青少年界）', formal: 1 },
  ],
  deidentifiedRows: [
    { status: '已納入正式名冊', identity: '社會青年', sector: '社會界', temple: '宏禮壇', studyClass: '講師班', title: '講師', functionalGroup: '道務組', cadreTier: '核心策劃' },
    { status: '已納入正式名冊', identity: '社會青年', sector: '社會界', temple: '宏德壇', studyClass: '考核', title: '壇主', functionalGroup: '未分組', cadreTier: '執行支援' },
    { status: '已納入正式名冊', identity: '社會青年', sector: '社會界', temple: '宏德壇', studyClass: '講師班', title: '講師', functionalGroup: '未分組', cadreTier: '執行支援' },
    { status: '已納入正式名冊', identity: '社會青年', sector: '社會界', temple: '宏禮壇', studyClass: '培德', title: '講員', functionalGroup: '行政總務組', cadreTier: '儲備核心' },
    { status: '已納入正式名冊', identity: '社會青年', sector: '社會界', temple: '宏禮壇', studyClass: '新民', title: '道親', functionalGroup: '行政總務組', cadreTier: '儲備核心' },
    { status: '已納入正式名冊', identity: '社會青年', sector: '社會界', temple: '宏禮壇', studyClass: '尚未參班', title: '道親', functionalGroup: '未分組', cadreTier: '執行支援' },
    { status: '已納入正式名冊', identity: '國中', sector: '青少年界', temple: '宏禮壇', studyClass: '青少年班', title: '道親', functionalGroup: '未分組', cadreTier: '學員（青少年界）' },
  ],
}

const rosterData = ref<RosterPayload>(FALLBACK_DATA)
let initialized = false

function fetchJsonp(url: string): Promise<RosterPayload> {
  return new Promise((resolve, reject) => {
    const cb = '__slidevCb_' + Date.now() + '_' + Math.floor(Math.random() * 9999)
    const sc = document.createElement('script')
    sc.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + cb
    const timer = setTimeout(() => {
      cleanup()
      reject(new Error('timeout'))
    }, 10000)
    const cleanup = () => {
      clearTimeout(timer)
      delete (window as any)[cb]
      if (sc.parentNode) sc.parentNode.removeChild(sc)
    }
    ;(window as any)[cb] = (d: RosterPayload) => {
      cleanup()
      resolve(d)
    }
    sc.onerror = () => {
      cleanup()
      reject(new Error('error'))
    }
    document.body.appendChild(sc)
  })
}

async function initPolling() {
  if (initialized || typeof window === 'undefined') return
  initialized = true

  const base = (import.meta as any).env?.BASE_URL || './'
  let webAppUrl = ''
  let pollInterval = 60

  try {
    const res = await fetch(`${base}config.json?t=${Date.now()}`, { cache: 'no-store' })
    if (res.ok) {
      const cfg = await res.json()
      if (cfg.webAppUrl) webAppUrl = String(cfg.webAppUrl).trim()
      if (cfg.pollIntervalSeconds) pollInterval = Number(cfg.pollIntervalSeconds)
    }
  } catch {}

  const apiParam = new URLSearchParams(window.location.search).get('api')
  if (apiParam) webAppUrl = apiParam.trim()

  const loadOnce = async () => {
    if (webAppUrl) {
      try {
        try {
          const r = await fetch(webAppUrl, { cache: 'no-store' })
          if (!r.ok) throw new Error('HTTP ' + r.status)
          rosterData.value = await r.json()
          return
        } catch {
          rosterData.value = await fetchJsonp(webAppUrl)
          return
        }
      } catch {}
    }
    try {
      const r = await fetch(`${base}data.json?t=${Date.now()}`, { cache: 'no-store' })
      if (r.ok) rosterData.value = await r.json()
    } catch {}
  }

  await loadOnce()
  if (webAppUrl) {
    setInterval(loadOnce, Math.max(15, pollInterval) * 1000)
  }
}

export function useRosterData() {
  initPolling()
  return { rosterData }
}
