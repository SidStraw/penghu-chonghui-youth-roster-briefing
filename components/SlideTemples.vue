<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()

const sortedTemples = computed(() =>
  [...rosterData.value.temples].sort((a, b) => b.total - a.total || b.formal - a.formal)
)

const maxTotal = computed(() => Math.max(...sortedTemples.value.map(t => t.total), 1))

const activeTemples = computed(() => sortedTemples.value.filter(t => t.total > 0))
const inactiveTemples = computed(() => sortedTemples.value.filter(t => t.total === 0))

function barWidth(v: number) {
  if (v <= 0) return '6px'
  return `${Math.max(10, Math.round((v / maxTotal.value) * 100))}%`
}

const footer = computed(() => {
  const top = activeTemples.value[0]
  const inactive = inactiveTemples.value.length
  if (!top) return '目前尚無公壇推薦名單'
  return inactive > 0
    ? `${top.temple}為主要來源（推薦 ${top.total} 位、正式 ${top.formal} 位）；尚有 ${inactive} 個公壇誠摯邀請舉薦`
    : `全數 ${rosterData.value.summary.totalTemples} 個公壇皆已參與推薦，感謝各壇前賢護持`
})
</script>

<template>
  <SlideShell
    kicker="02 · 公壇來源"
    title="各公壇參與與推薦現況"
    right-note="免切換一次看懂正式與跟進人數"
    :footer-note="footer"
  >
    <div class="temple-grid">
      <!-- Left: All Temples at Once -->
      <div class="panel list-panel">
        <div
          v-for="t in sortedTemples"
          :key="t.temple"
          class="t-row"
          :class="{ active: t.total > 0 }"
        >
          <div class="t-name" :class="{ muted: t.total === 0 }">{{ t.temple }}</div>
          <div class="t-track">
            <div
              class="t-fill"
              :style="{
                width: barWidth(t.total),
                backgroundColor: t.total > 0 ? '#e5a93b' : 'rgba(255,255,255,0.14)',
              }"
            ></div>
          </div>
          <div class="t-badges tabular">
            <template v-if="t.total > 0">
              <span class="badge-formal">正式 {{ t.formal }}</span>
              <span v-if="t.pending > 0" class="badge-pending">跟進 {{ t.pending }}</span>
              <span class="badge-total">共 {{ t.total }} 位</span>
            </template>
            <template v-else>
              <span class="badge-invite">邀請推薦中</span>
            </template>
          </div>
        </div>
      </div>

      <!-- Right: Summary & Invitation Card -->
      <div class="panel side-panel">
        <div class="side-block">
          <div class="s-label">公壇響應進度</div>
          <div class="s-hero tabular">
            {{ rosterData.summary.activeTemples }}
            <span class="s-of">/ {{ rosterData.summary.totalTemples }} 壇</span>
          </div>
          <div class="s-sub">
            已推薦公壇：<strong>{{ activeTemples.map(t => t.temple).join('、') || '尚無' }}</strong>
          </div>
        </div>

        <div class="side-divider"></div>

        <div class="side-block">
          <div class="s-label invite-lbl">
            {{ inactiveTemples.length > 0 ? `尚待響應公壇（${inactiveTemples.length} 壇）` : '全數公壇已響應' }}
          </div>
          <div v-if="inactiveTemples.length > 0" class="invite-chips">
            <span v-for="t in inactiveTemples" :key="t.temple" class="invite-chip">
              {{ t.temple }}
            </span>
          </div>
          <div class="s-note">
            {{
              inactiveTemples.length > 0
                ? '懇請各壇壇主與前賢舉薦家中年輕人與國中小孩子，一起加入陪伴行列。'
                : '感謝全體公壇前賢慈悲護持，持續培育澎湖道苗。'
            }}
          </div>
        </div>
      </div>
    </div>
  </SlideShell>
</template>

<style scoped>
.temple-grid {
  display: grid;
  grid-template-columns: 1.55fr 1fr;
  gap: 18px;
  height: 386px;
}
.panel {
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-radius: 14px;
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.list-panel {
  gap: 9px;
}
.t-row {
  display: grid;
  grid-template-columns: 82px 1fr 188px;
  align-items: center;
  gap: 12px;
  padding: 7px 12px;
  border-radius: 10px;
}
.t-row.active {
  background: rgba(240, 180, 73, 0.07);
}
.t-name {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--nv-text);
  text-align: right;
  white-space: nowrap;
}
.t-name.muted {
  color: var(--nv-muted);
  font-weight: 600;
}
.t-track {
  height: 13px;
  background: rgba(255, 255, 255, 0.07);
  border-radius: 999px;
  overflow: hidden;
}
.t-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.35s ease;
}
.t-badges {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  white-space: nowrap;
}
.badge-formal {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(240, 180, 73, 0.18);
  color: #f0b449;
  font-size: 11.5px;
  font-weight: 700;
}
.badge-pending {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.18);
  color: #60a5fa;
  font-size: 11.5px;
  font-weight: 700;
}
.badge-total {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--nv-text);
  min-width: 40px;
  text-align: right;
}
.badge-invite {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px dashed rgba(240, 180, 73, 0.45);
  color: rgba(240, 180, 73, 0.85);
  font-size: 11.5px;
  font-weight: 600;
}

.side-panel {
  padding: 24px 24px;
  justify-content: space-between;
}
.side-block {
  display: flex;
  flex-direction: column;
}
.s-label {
  font-size: 13px;
  font-weight: 700;
  color: var(--nv-muted);
  margin-bottom: 6px;
}
.invite-lbl {
  color: var(--nv-gold);
}
.s-hero {
  font-size: 46px;
  font-weight: 800;
  color: var(--nv-gold);
  line-height: 1.05;
  margin-bottom: 8px;
}
.s-of {
  font-size: 18px;
  font-weight: 700;
  color: var(--nv-muted);
}
.s-sub {
  font-size: 13.5px;
  color: var(--nv-muted);
  line-height: 1.5;
}
.s-sub strong {
  color: var(--nv-text);
}
.side-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin: 10px 0;
}
.invite-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin: 4px 0 10px;
}
.invite-chip {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(240, 180, 73, 0.12);
  border: 1px solid rgba(240, 180, 73, 0.35);
  color: var(--nv-text);
  font-size: 12.5px;
  font-weight: 700;
}
.s-note {
  font-size: 13px;
  color: var(--nv-muted);
  line-height: 1.55;
}
</style>
