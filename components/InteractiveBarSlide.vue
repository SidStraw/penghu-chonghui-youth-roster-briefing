<script setup lang="ts">
import { ref, computed } from 'vue'

export interface BarItem {
  label: string
  value: number
  color: string
  unit?: string
  heroText?: string
  heroTitle?: string
  heroDesc?: string
}

const props = defineProps<{
  items: BarItem[]
  maxValue?: number
  fixedRightHero?: string
  fixedRightTitle?: string
  fixedRightDesc?: string
}>()

const activeIdx = ref(0)

const maxVal = computed(() => {
  if (props.maxValue && props.maxValue > 0) return props.maxValue
  return Math.max(...props.items.map(i => i.value), 1)
})

const isInteractive = computed(() => !props.fixedRightHero && !props.fixedRightTitle && !props.fixedRightDesc)
const currentItem = computed(() => props.items[activeIdx.value] || props.items[0])

function barWidth(v: number) {
  if (v <= 0) return '6px'
  return `${Math.max(8, Math.round((v / maxVal.value) * 100))}%`
}
</script>

<template>
  <div class="split-wrap">
    <!-- Left Bars Panel -->
    <div class="panel left-panel">
      <div class="bar-list">
        <div
          v-for="(item, i) in items"
          :key="item.label"
          class="bar-item"
          :class="{ interactive: isInteractive, active: isInteractive && i === activeIdx }"
          @click.stop="isInteractive && (activeIdx = i)"
        >
          <div class="bar-label">{{ item.label }}</div>
          <div class="bar-track">
            <div
              class="bar-fill"
              :style="{ width: barWidth(item.value), backgroundColor: item.color }"
            ></div>
          </div>
          <div class="bar-val tabular">{{ item.value }} {{ item.unit || '位' }}</div>
        </div>
      </div>
    </div>

    <!-- Right Highlight Card -->
    <div class="panel right-panel">
      <div class="hero-num tabular">
        {{ fixedRightHero || currentItem?.heroText || `${currentItem?.value ?? 0} 位` }}
      </div>
      <div class="hero-title">
        {{ fixedRightTitle || currentItem?.heroTitle || currentItem?.label }}
      </div>
      <div class="hero-desc">
        {{ fixedRightDesc || currentItem?.heroDesc || '' }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.split-wrap {
  display: grid;
  grid-template-columns: 1.55fr 1fr;
  gap: 18px;
  height: 392px;
}
.panel {
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-radius: 14px;
  padding: 24px 26px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.bar-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.bar-item {
  display: grid;
  grid-template-columns: 112px 1fr 56px;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 999px;
  cursor: default;
  transition: background-color 0.16s ease;
}
.bar-item.interactive {
  cursor: pointer;
}
.bar-item.interactive:hover {
  background: rgba(255, 255, 255, 0.05);
}
.bar-item.interactive.active {
  background: rgba(255, 255, 255, 0.085);
}
.bar-label {
  font-size: 14px;
  font-weight: 700;
  color: var(--nv-text);
  text-align: right;
  white-space: nowrap;
}
.bar-track {
  height: 15px;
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
  white-space: nowrap;
}

.right-panel {
  padding: 28px 30px;
}
.hero-num {
  font-size: 52px;
  font-weight: 800;
  color: var(--nv-gold);
  line-height: 1.1;
  margin-bottom: 10px;
}
.hero-title {
  font-size: 19px;
  font-weight: 700;
  color: var(--nv-text);
  margin-bottom: 10px;
}
.hero-desc {
  font-size: 14px;
  color: var(--nv-muted);
  line-height: 1.6;
}
</style>
