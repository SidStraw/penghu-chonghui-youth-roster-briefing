<script setup lang="ts">
import { ref, computed } from 'vue'

export interface TabSeries {
  id: string
  label: string
  items: Array<{ label: string; value: number; color: string }>
}

const props = defineProps<{
  tabs: TabSeries[]
}>()

const activeTabId = ref(props.tabs[0]?.id || '')
const activeSeries = computed(() => props.tabs.find(t => t.id === activeTabId.value) || props.tabs[0])
const maxVal = computed(() => Math.max(...(activeSeries.value?.items.map(i => i.value) || [1]), 1))

function barWidth(v: number) {
  if (v <= 0) return '6px'
  return `${Math.max(8, Math.round((v / maxVal.value) * 100))}%`
}
</script>

<template>
  <div class="tab-panel">
    <div class="tabs-row">
      <button
        v-for="t in tabs"
        :key="t.id"
        class="pill-btn"
        :class="{ active: t.id === activeTabId }"
        @click.stop="activeTabId = t.id"
      >
        {{ t.label }}
      </button>
    </div>

    <div class="bar-list">
      <div
        v-for="(item, idx) in activeSeries?.items || []"
        :key="item.label"
        class="bar-row"
        :class="{ highlight: idx === 0 && item.value > 0 }"
      >
        <div class="bar-label" :class="{ muted: item.value === 0 }">{{ item.label }}</div>
        <div class="bar-track">
          <div
            class="bar-fill"
            :style="{ width: barWidth(item.value), backgroundColor: item.value > 0 ? item.color : 'rgba(255,255,255,0.14)' }"
          ></div>
        </div>
        <div class="bar-val tabular" :class="{ muted: item.value === 0 }">
          {{ item.value }} 位
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tab-panel {
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-radius: 14px;
  padding: 24px 36px;
  height: 392px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.tabs-row {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}
.pill-btn {
  padding: 7px 18px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.04);
  color: var(--nv-muted);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.16s ease;
}
.pill-btn:hover {
  border-color: var(--nv-gold);
  color: var(--nv-text);
}
.pill-btn.active {
  background: var(--nv-gold);
  border-color: var(--nv-gold);
  color: #0d1524;
  box-shadow: 0 0 18px rgba(240, 180, 73, 0.25);
}

.bar-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.bar-row {
  display: grid;
  grid-template-columns: 112px 1fr 62px;
  align-items: center;
  gap: 14px;
  padding: 7px 14px;
  border-radius: 999px;
}
.bar-row.highlight {
  background: rgba(255, 255, 255, 0.075);
}
.bar-label {
  font-size: 14px;
  font-weight: 700;
  color: var(--nv-text);
  text-align: right;
  white-space: nowrap;
}
.bar-track {
  height: 14px;
  background: rgba(255, 255, 255, 0.07);
  border-radius: 999px;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.35s ease;
}
.bar-val {
  font-size: 14px;
  font-weight: 800;
  color: var(--nv-gold);
  text-align: right;
}
.muted {
  color: var(--nv-muted) !important;
  font-weight: 500;
}
</style>
