<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()
const s = computed(() => rosterData.value.summary)
const stuFormal = computed(() => rosterData.value.sectors.find(x => x.key === '學界')?.formal ?? 0)
const stuPending = computed(() => rosterData.value.sectors.find(x => x.key === '學界')?.pendingContact ?? 0)
const socFormal = computed(() => rosterData.value.sectors.find(x => x.key === '社會界')?.formal ?? 0)
const ythFormal = computed(() => rosterData.value.sectors.find(x => x.key === '青少年界')?.formal ?? 0)
const inactiveTemples = computed(() => Math.max(s.value.totalTemples - s.value.activeTemples, 0))
const emptyGroupsText = computed(() => {
  const empty = rosterData.value.functionalGroups.filter(x => x.formal === 0).map(x => x.group)
  return empty.length > 0 ? `補齊${empty.join('與')}` : '強化各功能組分工協作'
})
const groupActionDesc = computed(() => {
  const unassigned = s.value.unassignedVolunteersCount
  if (unassigned > 0) {
    return `指派 ${unassigned} 位未分組正式志工，${emptyGroupsText.value}。`
  }
  return `正式志工皆已完成分組，持續${emptyGroupsText.value}與雙人備位傳承。`
})
const templeActionDesc = computed(() => {
  if (inactiveTemples.value > 0) {
    return `邀請其餘 ${inactiveTemples.value} 個公壇共同推薦，擴大參與並銜接大專與高中學界人才。`
  }
  return '所有公壇皆已參與推薦，持續深化各壇青年與學界人才銜接。'
})
</script>

<template>
  <SlideShell
    kicker="10 · 結構洞察與下一步"
    title="當前關鍵缺口與三大優先推動方向"
    right-note="穩固梯隊・補強組別・開發學界"
    footer-note="穩固梯隊・補強組別・開發學界"
  >
    <div class="final-wrap">
      <!-- Top Insight Highlight -->
      <div class="gap-banner">
        <div class="gap-num tabular">{{ stuFormal }} 位</div>
        <div class="gap-text">
          <div class="gap-title">
            <template v-if="stuFormal === 0">
              目前正式名冊尚無 <span class="gold">學界（大專／高中）</span> 成員
            </template>
            <template v-else>
              目前正式名冊已有 <span class="gold">學界（大專／高中）</span> {{ stuFormal }} 位成員
            </template>
          </div>
          <div class="gap-pills">
            <span class="gp">社會界主力：<strong class="gold">{{ socFormal }} 位</strong></span>
            <span class="gp">青少年界道苗：<strong class="gold">{{ ythFormal }} 位</strong></span>
            <span class="gp">待聯繫學界：<strong class="gold">{{ stuPending }} 位</strong></span>
          </div>
        </div>
      </div>

      <!-- Bottom 3 Priority Cards -->
      <div class="act-grid">
        <div class="act-card">
          <div class="act-num">01</div>
          <div class="act-title">跟進 {{ s.pendingContactCount + s.interviewedCount }} 位待處理名單</div>
          <div class="act-desc">優先聯繫 {{ s.pendingContactCount }} 位「待聯繫」與 {{ s.interviewedCount }} 位「已面談」，推進正式納入率。</div>
        </div>
        <div class="act-card">
          <div class="act-num">02</div>
          <div class="act-title">落實分組與雙人備位</div>
          <div class="act-desc">{{ groupActionDesc }}</div>
        </div>
        <div class="act-card">
          <div class="act-num">03</div>
          <div class="act-title">擴大公壇與銜接學界</div>
          <div class="act-desc">{{ templeActionDesc }}</div>
        </div>
      </div>
    </div>
  </SlideShell>
</template>

<style scoped>
.final-wrap {
  display: flex;
  flex-direction: column;
  gap: 18px;
  height: 378px;
  justify-content: center;
}
.gap-banner {
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-radius: 14px;
  padding: 18px 28px;
  display: flex;
  align-items: center;
  gap: 28px;
}
.gap-num {
  font-size: 54px;
  font-weight: 800;
  color: var(--nv-gold);
  line-height: 1;
  white-space: nowrap;
}
.gap-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--nv-text);
  margin-bottom: 10px;
}
.gold { color: var(--nv-gold); }
.gap-pills {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.gp {
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  font-size: 12.5px;
  color: var(--nv-muted);
}

.act-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.act-card {
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-top: 4px solid var(--nv-gold);
  border-radius: 14px;
  padding: 20px 20px;
}
.act-num {
  font-size: 32px;
  font-weight: 800;
  color: var(--nv-gold);
  line-height: 1.1;
  margin-bottom: 10px;
}
.act-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--nv-text);
  margin-bottom: 8px;
}
.act-desc {
  font-size: 13px;
  color: var(--nv-muted);
  line-height: 1.55;
}
</style>
