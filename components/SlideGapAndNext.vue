<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()
const s = computed(() => rosterData.value.summary)
const stuFormal = computed(() => rosterData.value.sectors.find(x => x.key === '學界')?.formal ?? 0)
const stuPending = computed(() => rosterData.value.sectors.find(x => x.key === '學界')?.pendingContact ?? 0)
const socFormal = computed(() => rosterData.value.sectors.find(x => x.key === '社會界')?.formal ?? 0)
const ythFormal = computed(() => rosterData.value.sectors.find(x => x.key === '青少年界')?.formal ?? 0)
</script>

<template>
  <SlideShell
    kicker="10 · 結構洞察與下一步"
    title="當前關鍵缺口與三大優先推動方向"
    right-note="穩固梯隊・補強組別・開發學界"
    footer-note="澎湖崇慧青少年界｜簡報完"
  >
    <div class="final-wrap">
      <!-- Top Insight Highlight -->
      <div class="gap-banner">
        <div class="gap-num tabular">{{ stuFormal }} 位</div>
        <div class="gap-text">
          <div class="gap-title">目前正式名冊尚無 <span class="gold">學界（大專／高中）</span> 成員</div>
          <div class="gap-pills">
            <span class="gp">社會界主力：<strong class="gold">{{ socFormal }} 位</strong></span>
            <span class="gp">青少年界道苗：<strong class="gold">{{ ythFormal }} 位</strong></span>
            <span class="gp">待聯繫高中生：<strong class="gold">{{ stuPending }} 位</strong></span>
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
          <div class="act-desc">指派 {{ s.unassignedVolunteersCount }} 位未分組社會界志工，補齊成全組與影音紀錄組。</div>
        </div>
        <div class="act-card">
          <div class="act-num">03</div>
          <div class="act-title">擴大公壇與銜接學界</div>
          <div class="act-desc">邀請其餘 {{ s.totalTemples - s.activeTemples }} 個公壇共同推薦，填補學界大專與高中生斷層。</div>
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
