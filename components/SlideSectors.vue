<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()

const soc = computed(() => rosterData.value.sectors.find(x => x.key === '社會界') || { total: 10, formal: 6, pendingContact: 3 })
const stu = computed(() => rosterData.value.sectors.find(x => x.key === '學界') || { total: 1, formal: 0, pendingContact: 1 })
const yth = computed(() => rosterData.value.sectors.find(x => x.key === '青少年界') || { total: 2, formal: 1, interviewed: 1 })
</script>

<template>
  <SlideShell
    kicker="02 · 組織章程（一）"
    title="依年齡與就學階段劃分三大區塊"
    right-note="社會界・學界・青少年界"
    footer-note="由總名冊依身分別自動分流，各區塊定位清晰"
  >
    <div class="sec-grid">
      <div class="sec-card" style="border-top-color: #e5a93b;">
        <div class="sec-tag" style="color: #e5a93b;">社會青年</div>
        <div class="sec-title">社會界</div>
        <div class="sec-num tabular" style="color: #e5a93b;">{{ soc.formal }} <span class="unit">位正式</span></div>
        <div class="sec-sub">總推薦 {{ soc.total }} 位・待聯繫 {{ soc.pendingContact }} 位</div>
        <div class="sec-desc">決策帶領群、儲備核心與活動執行主力，承擔隊務推動與陪伴後進。</div>
      </div>

      <div class="sec-card" style="border-top-color: #3b82f6;">
        <div class="sec-tag" style="color: #60a5fa;">大專 ／ 高中部</div>
        <div class="sec-title">學界</div>
        <div class="sec-num tabular" style="color: #60a5fa;">{{ stu.formal }} <span class="unit">位正式</span></div>
        <div class="sec-sub">總推薦 {{ stu.total }} 位・待聯繫 {{ stu.pendingContact }} 位</div>
        <div class="sec-desc">承上啟下的青年銜接梯隊，架構已預留完備，加入後無縫銜接執行支援。</div>
      </div>

      <div class="sec-card" style="border-top-color: #10b981;">
        <div class="sec-tag" style="color: #34d399;">國中 ／ 國小</div>
        <div class="sec-title">青少年界</div>
        <div class="sec-num tabular" style="color: #34d399;">{{ yth.formal }} <span class="unit">位正式</span></div>
        <div class="sec-sub">總推薦 {{ yth.total }} 位・已面談 {{ yth.interviewed }} 位</div>
        <div class="sec-desc">道苗培育成全對象，參與志工體驗與常規學習，依章程免列功能組。</div>
      </div>
    </div>
  </SlideShell>
</template>

<style scoped>
.sec-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  height: 356px;
}
.sec-card {
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-top: 4px solid var(--nv-gold);
  border-radius: 14px;
  padding: 24px 22px;
  display: flex;
  flex-direction: column;
}
.sec-tag {
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 4px;
}
.sec-title {
  font-size: 24px;
  font-weight: 800;
  color: var(--nv-text);
  margin-bottom: 18px;
}
.sec-num {
  font-size: 46px;
  font-weight: 800;
  line-height: 1.05;
  margin-bottom: 6px;
}
.unit {
  font-size: 15px;
  font-weight: 600;
  color: var(--nv-muted);
}
.sec-sub {
  font-size: 13px;
  color: var(--nv-muted);
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.sec-desc {
  font-size: 14px;
  color: var(--nv-text);
  opacity: 0.9;
  line-height: 1.6;
}
</style>
