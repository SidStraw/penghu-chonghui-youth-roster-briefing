<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()

const titleColors = ['#3b82f6', '#e5a93b', '#10b981', '#8b5cf6', '#64748b', '#64748b']
const classColors = ['#e5a93b', '#10b981', '#3b82f6', '#3b82f6', '#8b5cf6', '#94a3b8']

const formalTitles = computed(() =>
  [...rosterData.value.titles].filter(t => t.formal > 0).sort((a, b) => b.formal - a.formal)
)
const formalClasses = computed(() =>
  [...rosterData.value.classes].filter(c => c.formal > 0).sort((a, b) => b.formal - a.formal)
)

const maxTitle = computed(() => Math.max(...formalTitles.value.map(x => x.formal), 1))
const maxClass = computed(() => Math.max(...formalClasses.value.map(x => x.formal), 1))

function barWidth(v: number, max: number) {
  if (v <= 0) return '6px'
  return `${Math.max(12, Math.round((v / max) * 100))}%`
}

const footerNote = computed(() => {
  const cadreTitles = ['講師', '壇主', '副壇主', '講員', '辦事人員']
  const parts = cadreTitles
    .map(name => ({ name, count: rosterData.value.titles.find(t => t.name === name)?.formal ?? 0 }))
    .filter(x => x.count > 0)
    .map(x => `${x.name} ${x.count} 位`)
  return parts.length > 0 ? `${parts.join('、')}，道務骨幹穩定` : `目前正式成員共 ${rosterData.value.summary.formalCount} 位`
})
</script>

<template>
  <SlideShell
    kicker="08 · 道場資歷"
    title="正式成員天職與班程分佈"
    :right-note="`正式成員共 ${rosterData.summary.formalCount} 位・免切換一次看懂`"
    :footer-note="footerNote"
  >
    <div class="dual-grid">
      <!-- Left: Titles -->
      <div class="panel">
        <div class="p-head">
          <div class="p-title">目前天職結構</div>
          <div class="p-sub tabular">{{ rosterData.summary.formalCount }} 位</div>
        </div>
        <div class="bar-list">
          <div v-for="(t, i) in formalTitles" :key="t.name" class="bar-row">
            <div class="b-lbl">{{ t.name }}</div>
            <div class="b-track">
              <div
                class="b-fill"
                :style="{ width: barWidth(t.formal, maxTitle), backgroundColor: titleColors[i % titleColors.length] }"
              ></div>
            </div>
            <div class="b-val tabular">{{ t.formal }} 位</div>
          </div>
        </div>
      </div>

      <!-- Right: Classes -->
      <div class="panel">
        <div class="p-head">
          <div class="p-title">實際適用班程</div>
          <div class="p-sub tabular">{{ rosterData.summary.formalCount }} 位</div>
        </div>
        <div class="bar-list">
          <div v-for="(c, i) in formalClasses" :key="c.name" class="bar-row">
            <div class="b-lbl">{{ c.name }}</div>
            <div class="b-track">
              <div
                class="b-fill"
                :style="{ width: barWidth(c.formal, maxClass), backgroundColor: classColors[i % classColors.length] }"
              ></div>
            </div>
            <div class="b-val tabular">{{ c.formal }} 位</div>
          </div>
        </div>
      </div>
    </div>
  </SlideShell>
</template>

<style scoped>
.dual-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  height: 382px;
}
.panel {
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-radius: 14px;
  padding: 22px 24px;
  display: flex;
  flex-direction: column;
}
.p-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding-bottom: 12px;
  margin-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.09);
}
.p-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--nv-gold);
}
.p-sub {
  font-size: 13px;
  color: var(--nv-muted);
  font-weight: 600;
}
.bar-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 13px;
}
.bar-row {
  display: grid;
  grid-template-columns: 76px 1fr 48px;
  align-items: center;
  gap: 12px;
}
.b-lbl {
  font-size: 14px;
  font-weight: 700;
  color: var(--nv-text);
  text-align: right;
  white-space: nowrap;
}
.b-track {
  height: 14px;
  background: rgba(255, 255, 255, 0.07);
  border-radius: 999px;
  overflow: hidden;
}
.b-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.35s ease;
}
.b-val {
  font-size: 14px;
  font-weight: 800;
  color: var(--nv-gold);
  text-align: right;
}
</style>
