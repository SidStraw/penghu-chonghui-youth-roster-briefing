<script setup lang="ts">
import { computed, ref } from 'vue'
import { useNav, useSlideContext } from '@slidev/client'
import { usePresenterControls } from '../composables/usePresenterControls'
import { useRosterData } from '../composables/useRosterData'

const props = defineProps<{
  kicker?: string
  title?: string
  rightNote?: string
  footerNote?: string
  isCover?: boolean
}>()

const { currentPage, total, go, slides, isPresenter, isPresenterAvailable, enterPresenter, exitPresenter, router, currentRoute } = useNav()
const { $renderContext, $page } = useSlideContext()
const { rosterData, isRefreshing, refreshNow } = useRosterData()
const {
  hiddenSlides,
  isScreenBlanked,
  isSlideHidden,
  toggleSlideHidden,
  showAllSlides,
  toggleBlankScreen,
  findNextVisibleSlide,
} = usePresenterControls()

const isPresenterMain = computed(() => isPresenter.value && $renderContext.value === 'presenter')
const isViewerContext = computed(() => !isPresenter.value && $renderContext.value !== 'previewNext' && $page.value === currentPage.value)
const showControls = computed(() => !isPresenter.value || isPresenterMain.value)
const currentIsHidden = computed(() => isSlideHidden(currentPage.value))
const hiddenCount = computed(() => hiddenSlides.value.filter(no => no >= 1 && no <= total.value).length)
const visibleCount = computed(() => Math.max(total.value - hiddenCount.value, 0))
const prevVisiblePage = computed(() => findNextVisibleSlide(currentPage.value, total.value, -1))
const nextVisiblePage = computed(() => findNextVisibleSlide(currentPage.value, total.value, 1))

function goPrevVisible() {
  if (prevVisiblePage.value !== null)
    go(prevVisiblePage.value)
}

function goNextVisible() {
  if (nextVisiblePage.value !== null)
    go(nextVisiblePage.value)
}

function buildSlideHref(presenter: boolean) {
  const target = slides.value.find(route => route.no === currentPage.value)
  const slug = target?.meta?.slide?.frontmatter?.routeAlias ?? currentPage.value
  const path = presenter ? `/presenter/${slug}` : `/${slug}`
  return router.resolve({
    path,
    query: { ...currentRoute.value.query },
  }).href
}

function openPresenterWindow() {
  if (typeof window === 'undefined') {
    enterPresenter()
    return
  }
  const win = window.open(buildSlideHref(true), 'slidev-presenter')
  if (win)
    win.focus?.()
  else
    enterPresenter()
}

function openViewerWindow() {
  if (typeof window === 'undefined') {
    exitPresenter()
    return
  }
  const win = window.open(buildSlideHref(false), 'slidev-viewer')
  if (win)
    win.focus?.()
  else
    exitPresenter()
}

const showToc = ref(false)
const isFullscreen = ref(false)

function toggleFullscreen() {
  if (typeof document === 'undefined') return
  if (document.fullscreenElement) {
    void document.exitFullscreen()
    isFullscreen.value = false
  } else {
    void document.documentElement.requestFullscreen?.()
    isFullscreen.value = true
  }
}

function jumpTo(no: number) {
  showToc.value = false
  go(no)
}

const tocItems = computed(() =>
  slides.value.map(route => ({
    no: route.no,
    title: route.meta?.slide?.title || (route.no === 1 ? '封面' : `第 ${route.no} 頁`),
    hidden: isSlideHidden(route.no),
  }))
)

function handleToggleHidden(no: number) {
  toggleSlideHidden(no, total.value)
}

const progressWidth = computed(() => `${(currentPage.value / Math.max(total.value, 1)) * 100}%`)
const pageText = computed(() => {
  const cur = String(currentPage.value).padStart(2, '0')
  const tot = String(total.value).padStart(2, '0')
  return `${cur} / ${tot}`
})
const syncLabel = computed(() => {
  const meta = rosterData.value.meta
  const mode = meta?.sourceMode === 'live-apps-script' ? '即時資料' : '離線快照'
  const ts = (meta?.generatedAt || '').slice(0, 16)
  return ts ? `${mode}｜${ts}` : mode
})
</script>

<template>
  <div class="shell">
    <!-- Left / Right subtle click navigation zones (skip hidden slides) -->
    <div
      v-if="prevVisiblePage !== null"
      class="edge-zone edge-left"
      @click.stop="goPrevVisible"
      title="上一頁"
    >
      <span class="edge-arrow">&lsaquo;</span>
    </div>
    <div
      v-if="nextVisiblePage !== null"
      class="edge-zone edge-right"
      @click.stop="goNextVisible"
      title="下一頁"
    >
      <span class="edge-arrow">&rsaquo;</span>
    </div>

    <!-- Presenter status banners (never cover presenter notes or slide) -->
    <div v-if="isPresenterMain && (isScreenBlanked || currentIsHidden)" class="status-banner-row">
      <button
        v-if="isScreenBlanked"
        type="button"
        class="status-banner warn"
        title="點此或按 B 鍵恢復觀眾畫面"
        @click.stop="toggleBlankScreen"
      >
        觀眾端黑屏中 · 點此或按 B 恢復
      </button>
      <button
        v-if="currentIsHidden"
        type="button"
        class="status-banner muted"
        title="點此取消隱藏此頁"
        @click.stop="handleToggleHidden(currentPage)"
      >
        此頁已隱藏（觀眾不會同步此頁）· 恢復顯示
      </button>
    </div>

    <!-- Header (non-cover slides) -->
    <header v-if="!isCover" class="shell-header">
      <div class="header-left">
        <div v-if="kicker" class="shell-kicker">{{ kicker }}</div>
        <h2 v-if="title" class="shell-title">{{ title }}</h2>
      </div>
      <div v-if="rightNote" class="header-right">{{ rightNote }}</div>
    </header>

    <!-- Main Slide Content -->
    <div class="shell-body" :class="{ 'cover-body': isCover }">
      <slot />
    </div>

    <!-- Footer Strip -->
    <footer class="shell-footer">
      <div class="footer-left">
        <span class="gold-dot"></span>
        <span>{{ footerNote || '澎湖崇慧青少年界' }}</span>
      </div>
      <div class="footer-right">
        <button
          v-if="showControls"
          type="button"
          class="tool-pill"
          :class="{ 'pill-has-hidden': hiddenCount > 0 }"
          title="開啟目錄跳頁，並可暫時隱藏或顯示指定頁面（關掉後仍保留設定）"
          @click.stop="showToc = !showToc"
        >
          {{ hiddenCount > 0 ? `目錄 · 藏${hiddenCount}` : '目錄' }}
        </button>
        <button
          v-if="showControls"
          type="button"
          class="tool-pill"
          :class="{ 'pill-warn': isScreenBlanked }"
          :title="isPresenterMain ? '一鍵黑屏遮蔽觀眾畫面（快捷鍵 B）' : '一鍵黑屏暫停畫面（快捷鍵 B）'"
          @click.stop="toggleBlankScreen"
        >
          {{ isScreenBlanked ? '恢復畫面' : '黑屏' }}
        </button>
        <button
          v-if="!isPresenter && isPresenterAvailable"
          type="button"
          class="tool-pill"
          title="在新視窗開啟簡報者模式（保留目前播放視窗同步投影）"
          @click.stop="openPresenterWindow"
        >
          簡報者
        </button>
        <button
          v-if="isPresenterMain"
          type="button"
          class="tool-pill"
          title="在新視窗開啟觀眾播放模式（隨簡報者自動同步換頁）"
          @click.stop="openViewerWindow"
        >
          觀眾視窗
        </button>
        <button
          v-if="!isPresenter"
          type="button"
          class="tool-pill"
          :title="isFullscreen ? '離開全螢幕' : '切換全螢幕投影'"
          @click.stop="toggleFullscreen"
        >
          {{ isFullscreen ? '離開全螢幕' : '全螢幕' }}
        </button>
        <button
          type="button"
          class="sync-pill tabular"
          :disabled="isRefreshing"
          :title="isRefreshing ? '正在更新資料...' : '點選立即重新整理最新資料'"
          @click.stop="refreshNow(true)"
        >
          <span
            class="sync-dot"
            :class="{ live: rosterData.meta?.sourceMode === 'live-apps-script', spinning: isRefreshing }"
          ></span>
          <span>{{ isRefreshing ? '更新中...' : syncLabel }}</span>
        </button>
        <div class="page-pill tabular">{{ pageText }}</div>
      </div>
    </footer>

    <!-- Chinese TOC & Temporary Hide Modal -->
    <div v-if="showToc" class="toc-backdrop" @click.stop="showToc = false">
      <div class="toc-panel" @click.stop>
        <div class="toc-head">
          <div class="toc-head-left">
            <span class="toc-title">簡報目錄</span>
            <span class="toc-stat tabular">顯示 {{ visibleCount }} / {{ total }} 頁{{ hiddenCount > 0 ? `（已隱藏 ${hiddenCount} 頁）` : '' }}</span>
          </div>
          <div class="toc-head-actions">
            <button
              v-if="hiddenCount > 0"
              type="button"
              class="toc-action-btn"
              title="一次恢復顯示所有頁面"
              @click.stop="showAllSlides"
            >
              全部顯示
            </button>
            <button type="button" class="toc-close" @click.stop="showToc = false">關閉</button>
          </div>
        </div>
        <div class="toc-tip">點標題直接跳頁；點右側按鈕可暫時隱藏或顯示頁面（設定會保留至手動解除）。</div>
        <div class="toc-grid">
          <div
            v-for="item in tocItems"
            :key="item.no"
            class="toc-row"
            :class="{ active: item.no === currentPage, hidden: item.hidden }"
          >
            <button
              type="button"
              class="toc-item"
              @click.stop="jumpTo(item.no)"
            >
              <span class="toc-no tabular">{{ String(item.no).padStart(2, '0') }}</span>
              <span class="toc-name">{{ item.title }}</span>
            </button>
            <button
              type="button"
              class="toc-hide-btn"
              :class="{ 'is-hidden': item.hidden }"
              :disabled="!item.hidden && visibleCount <= 1"
              :title="item.hidden ? '恢復顯示此頁' : (visibleCount <= 1 ? '至少需保留一頁顯示' : '暫時隱藏此頁（切換上下頁時會自動跳過）')"
              @click.stop="handleToggleHidden(item.no)"
            >
              {{ item.hidden ? '已隱藏' : '隱藏' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Audience Fullscreen Blank Overlay -->
    <Teleport to="body">
      <div
        v-if="isViewerContext && isScreenBlanked"
        class="blank-overlay"
        title="點擊畫面或按 B 鍵恢復顯示"
        @click="toggleBlankScreen"
      >
        <span class="blank-hint">點擊畫面或按 B 鍵恢復顯示</span>
      </div>
    </Teleport>

    <!-- Bottom Gold Progress Line -->
    <div class="progress-track">
      <div class="progress-fill" :style="{ width: progressWidth }"></div>
    </div>
  </div>
</template>

<style scoped>
.shell {
  position: relative;
  width: 980px;
  height: 551px;
  padding: 28px 54px 36px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

.edge-zone {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 92px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 10px;
  z-index: 30;
  transition: background-color 0.18s ease, color 0.18s ease;
  color: rgba(255, 255, 255, 0.28);
}
.edge-zone:hover {
  background: rgba(255, 255, 255, 0.08);
  color: var(--nv-gold);
}
.edge-left { left: 6px; }
.edge-right { right: 6px; }
.edge-arrow {
  font-size: 32px;
  font-weight: 300;
  line-height: 1;
  user-select: none;
}

.shell-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding-bottom: 12px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--nv-gold-dim);
  flex-shrink: 0;
}
.shell-kicker {
  font-size: 12px;
  font-weight: 700;
  color: var(--nv-gold);
  letter-spacing: 0.06em;
  margin-bottom: 4px;
}
.shell-title {
  margin: 0;
  font-size: 26px;
  font-weight: 800;
  color: var(--nv-text);
  line-height: 1.2;
}
.header-right {
  font-size: 13px;
  color: var(--nv-muted);
  white-space: nowrap;
}

.shell-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.cover-body {
  justify-content: center;
}

.shell-footer {
  position: absolute;
  left: 54px;
  right: 54px;
  bottom: 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--nv-muted);
}
.footer-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
.gold-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--nv-gold);
  display: inline-block;
}
.footer-right {
  display: flex;
  align-items: center;
  gap: 6px;
}
.tool-pill {
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.04);
  color: var(--nv-muted);
  font-size: 11px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.tool-pill:hover {
  border-color: var(--nv-gold);
  color: var(--nv-gold);
}
.tool-pill.pill-has-hidden {
  border-color: rgba(240, 180, 73, 0.45);
  color: var(--nv-gold);
}
.tool-pill.pill-warn {
  border-color: var(--nv-gold);
  background: rgba(240, 180, 73, 0.22);
  color: #fde68a;
}
.status-banner-row {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 45;
  display: flex;
  align-items: center;
  gap: 8px;
}
.status-banner {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  backdrop-filter: blur(4px);
}
.status-banner.warn {
  border: 1px solid var(--nv-gold);
  background: rgba(240, 180, 73, 0.22);
  color: #fef3c7;
}
.status-banner.muted {
  border: 1px solid rgba(148, 163, 184, 0.55);
  background: rgba(15, 23, 42, 0.85);
  color: #e2e8f0;
}
.toc-backdrop {
  position: absolute;
  inset: 0;
  z-index: 60;
  background: rgba(8, 13, 24, 0.82);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 36px;
}
.toc-panel {
  width: 100%;
  max-width: 820px;
  background: #121d31;
  border: 1px solid rgba(240, 180, 73, 0.4);
  border-radius: 14px;
  padding: 14px 18px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55);
}
.toc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 8px;
  margin-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
.toc-head-left {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.toc-head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.toc-title {
  font-size: 15px;
  font-weight: 800;
  color: var(--nv-gold);
}
.toc-stat {
  font-size: 12px;
  color: var(--nv-muted);
}
.toc-tip {
  font-size: 11px;
  color: var(--nv-muted);
  margin-bottom: 10px;
}
.toc-action-btn {
  padding: 3px 12px;
  border-radius: 999px;
  border: 1px solid rgba(240, 180, 73, 0.55);
  background: rgba(240, 180, 73, 0.14);
  color: var(--nv-gold);
  font-size: 12px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
}
.toc-action-btn:hover {
  background: rgba(240, 180, 73, 0.25);
}
.toc-close {
  padding: 3px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: transparent;
  color: var(--nv-text);
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
}
.toc-close:hover {
  border-color: var(--nv-gold);
  color: var(--nv-gold);
}
.toc-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 7px;
}
.toc-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 6px 4px 8px;
  border-radius: 9px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
  transition: all 0.15s ease;
}
.toc-row:hover {
  border-color: rgba(240, 180, 73, 0.6);
  background: rgba(240, 180, 73, 0.07);
}
.toc-row.active {
  border-color: var(--nv-gold);
  background: rgba(240, 180, 73, 0.16);
}
.toc-row.hidden {
  border-style: dashed;
  border-color: rgba(148, 163, 184, 0.35);
  background: rgba(15, 23, 42, 0.45);
}
.toc-item {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 3px 4px;
  border: none;
  background: transparent;
  color: var(--nv-text);
  font-size: 12.5px;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
}
.toc-row.active .toc-item {
  color: var(--nv-gold);
  font-weight: 700;
}
.toc-row.hidden .toc-item {
  opacity: 0.55;
  text-decoration: line-through;
}
.toc-no {
  font-size: 11.5px;
  font-weight: 800;
  color: var(--nv-gold);
  min-width: 20px;
}
.toc-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.toc-hide-btn {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.04);
  color: var(--nv-muted);
  font-size: 11px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s ease;
}
.toc-hide-btn:hover:not(:disabled) {
  border-color: var(--nv-gold);
  color: var(--nv-gold);
}
.toc-hide-btn.is-hidden {
  border-color: rgba(240, 180, 73, 0.6);
  background: rgba(240, 180, 73, 0.18);
  color: #fde68a;
}
.toc-hide-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.sync-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.03);
  color: var(--nv-muted);
  font-size: 11px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.sync-pill:hover:not(:disabled) {
  border-color: var(--nv-gold);
  color: var(--nv-text);
}
.sync-pill:disabled {
  cursor: wait;
  opacity: 0.75;
}
.sync-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--nv-muted);
  display: inline-block;
}
.sync-dot.live {
  background: var(--nv-green);
}
.sync-dot.spinning {
  background: var(--nv-gold);
}
.page-pill {
  padding: 2px 11px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: var(--nv-muted);
  font-size: 11px;
  font-weight: 600;
}

.progress-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 4px;
  background: rgba(255, 255, 255, 0.06);
}
.progress-fill {
  height: 100%;
  background: var(--nv-gold);
  transition: width 0.25s ease;
}
</style>
