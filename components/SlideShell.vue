<script setup lang="ts">
import { computed, ref } from 'vue'
import { useNav } from '@slidev/client'
import { useRosterData } from '../composables/useRosterData'

const props = defineProps<{
  kicker?: string
  title?: string
  rightNote?: string
  footerNote?: string
  isCover?: boolean
}>()

const { currentPage, total, prev, next, go, slides, isPresenter, isPresenterAvailable, enterPresenter } = useNav()
const { rosterData, isRefreshing, refreshNow } = useRosterData()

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
  }))
)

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
    <!-- Left / Right subtle click navigation zones -->
    <div
      v-if="currentPage > 1"
      class="edge-zone edge-left"
      @click.stop="prev()"
      title="上一頁"
    >
      <span class="edge-arrow">&lsaquo;</span>
    </div>
    <div
      v-if="currentPage < total"
      class="edge-zone edge-right"
      @click.stop="next()"
      title="下一頁"
    >
      <span class="edge-arrow">&rsaquo;</span>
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
          v-if="!isPresenter"
          type="button"
          class="tool-pill"
          title="開啟中文目錄快速跳頁"
          @click.stop="showToc = !showToc"
        >
          目錄
        </button>
        <button
          v-if="!isPresenter && isPresenterAvailable"
          type="button"
          class="tool-pill"
          title="開啟簡報者模式（雙螢幕與講稿計時）"
          @click.stop="enterPresenter()"
        >
          簡報者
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

    <!-- Chinese TOC Modal -->
    <div v-if="showToc" class="toc-backdrop" @click.stop="showToc = false">
      <div class="toc-panel" @click.stop>
        <div class="toc-head">
          <span class="toc-title">簡報目錄（共 {{ total }} 頁）</span>
          <button type="button" class="toc-close" @click.stop="showToc = false">關閉</button>
        </div>
        <div class="toc-grid">
          <button
            v-for="item in tocItems"
            :key="item.no"
            type="button"
            class="toc-item"
            :class="{ active: item.no === currentPage }"
            @click.stop="jumpTo(item.no)"
          >
            <span class="toc-no tabular">{{ String(item.no).padStart(2, '0') }}</span>
            <span class="toc-name">{{ item.title }}</span>
          </button>
        </div>
      </div>
    </div>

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
.toc-backdrop {
  position: absolute;
  inset: 0;
  z-index: 60;
  background: rgba(8, 13, 24, 0.78);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 48px;
}
.toc-panel {
  width: 100%;
  max-width: 780px;
  background: #121d31;
  border: 1px solid rgba(240, 180, 73, 0.4);
  border-radius: 14px;
  padding: 18px 22px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55);
}
.toc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 10px;
  margin-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
.toc-title {
  font-size: 15px;
  font-weight: 800;
  color: var(--nv-gold);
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
  gap: 8px;
}
.toc-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 9px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
  color: var(--nv-text);
  font-size: 13px;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: all 0.15s ease;
}
.toc-item:hover {
  border-color: var(--nv-gold);
  background: rgba(240, 180, 73, 0.09);
}
.toc-item.active {
  border-color: var(--nv-gold);
  background: rgba(240, 180, 73, 0.18);
  color: var(--nv-gold);
  font-weight: 700;
}
.toc-no {
  font-size: 12px;
  font-weight: 800;
  color: var(--nv-gold);
  min-width: 22px;
}
.toc-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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
