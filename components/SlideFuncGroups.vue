<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()

const GROUP_META = [
  {
    name: '道務組',
    color: '#10b981',
    desc: '規劃班程內容、講師安排與活動流程，讓每次聚會充實有收穫。',
  },
  {
    name: '成全組',
    color: '#3b82f6',
    desc: '聯繫家長、關懷孩子出缺席與近況，建立道場與家庭的溫暖橋樑。',
  },
  {
    name: '行政總務組',
    color: '#e5a93b',
    desc: '負責報名名冊、場地茶水、物資採買與各項活動後勤支援。',
  },
  {
    name: '影音紀錄組',
    color: '#8b5cf6',
    desc: '協助活動拍照、錄影與成果整理，留存孩子成長回憶讓長輩放心。',
  },
]

const s = computed(() => rosterData.value.summary)
const groupCards = computed(() =>
  GROUP_META.map(meta => ({
    ...meta,
    count: rosterData.value.functionalGroups.find(x => x.group === meta.name)?.formal ?? 0,
  }))
)

const footerNote = computed(() => {
  const youthFormal = rosterData.value.sectors.find(x => x.key === '青少年界')?.formal ?? 0
  return youthFormal > 0
    ? `青少年學員 ${youthFormal} 位為培育對象，免列功能組`
    : '青少年學員為培育對象，依章程免列功能組'
})
</script>

<template>
  <SlideShell
    kicker="06 · 功能組別"
    title="四大功能組在做什麼？目前人力配置"
    :right-note="`社會界與學界正式志工共 ${s.formalVolunteersCount} 位`"
    :footer-note="footerNote"
  >
    <div class="fg-wrap">
      <!-- Top Summary Strip -->
      <div class="fg-strip tabular">
        <div class="strip-item">
          <span class="st-lbl">正式志工總數</span>
          <strong class="st-val">{{ s.formalVolunteersCount }} 位</strong>
        </div>
        <div class="strip-sep"></div>
        <div class="strip-item">
          <span class="st-lbl">已完成分組</span>
          <strong class="st-val" style="color: #34d399;">{{ s.assignedVolunteersCount }} 位</strong>
        </div>
        <div class="strip-sep"></div>
        <div class="strip-item">
          <span class="st-lbl">尚未分組待分配</span>
          <strong class="st-val" :style="{ color: s.unassignedVolunteersCount > 0 ? '#f87171' : '#34d399' }">
            {{ s.unassignedVolunteersCount }} 位
          </strong>
        </div>
        <div class="strip-sep"></div>
        <div class="strip-item">
          <span class="st-lbl">分組配置率</span>
          <strong class="st-val" style="color: #f0b449;">{{ (s.groupingRate * 100).toFixed(0) }}%</strong>
        </div>
      </div>

      <!-- 2x2 Functional Group Cards -->
      <div class="fg-grid">
        <div
          v-for="g in groupCards"
          :key="g.name"
          class="fg-card"
          :class="{ empty: g.count === 0 }"
          :style="{ borderLeftColor: g.color }"
        >
          <div class="fg-head">
            <div class="fg-name">{{ g.name }}</div>
            <div class="fg-badge tabular" :class="{ zero: g.count === 0 }">
              {{ g.count > 0 ? `${g.count} 位` : '0 位・待補強' }}
            </div>
          </div>
          <div class="fg-desc">{{ g.desc }}</div>
        </div>
      </div>
    </div>
  </SlideShell>
</template>

<style scoped>
.fg-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 382px;
}
.fg-strip {
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-radius: 12px;
  padding: 13px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.strip-item {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.st-lbl {
  font-size: 13px;
  color: var(--nv-muted);
  font-weight: 600;
}
.st-val {
  font-size: 22px;
  font-weight: 800;
  color: var(--nv-text);
}
.strip-sep {
  width: 1px;
  height: 24px;
  background: rgba(255, 255, 255, 0.12);
}

.fg-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.fg-card {
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-left: 4px solid var(--nv-gold);
  border-radius: 14px;
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.fg-card.empty {
  background: rgba(220, 83, 83, 0.06);
  border-color: rgba(220, 83, 83, 0.28);
}
.fg-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.fg-name {
  font-size: 20px;
  font-weight: 800;
  color: var(--nv-text);
}
.fg-badge {
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(240, 180, 73, 0.18);
  color: var(--nv-gold);
  font-size: 13px;
  font-weight: 800;
}
.fg-badge.zero {
  background: rgba(220, 83, 83, 0.2);
  color: #f87171;
}
.fg-desc {
  font-size: 14px;
  color: var(--nv-muted);
  line-height: 1.6;
}
</style>
