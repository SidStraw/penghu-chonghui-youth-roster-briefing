<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()

const tierItems = computed(() => {
  const tiers = rosterData.value.cadreTiers
  const get = (t: string) => tiers.find(x => x.tier === t)?.formal ?? 0
  return [
    {
      label: '核心策劃',
      value: get('核心策劃'),
      color: '#e5a93b',
      heroText: `${(rosterData.value.summary.coreAchievementRate * 100).toFixed(1)}%`,
      heroTitle: '核心建置達成率',
      heroDesc: `目標 3～5 位，目前核心 ${get('核心策劃')} 位、已備儲備核心 ${get('儲備核心')} 位，採一對一雙人備位傳承。`,
    },
    {
      label: '儲備核心',
      value: get('儲備核心'),
      color: '#10b981',
      heroText: `${get('儲備核心')} 位`,
      heroTitle: '儲備核心（雙人備位）',
      heroDesc: '協同組務行政與演練承擔，與核心搭檔建立一對一代理與培育機制。',
    },
    {
      label: '執行支援',
      value: get('執行支援'),
      color: '#3b82f6',
      heroText: `${get('執行支援')} 位`,
      heroTitle: '執行支援人力',
      heroDesc: '支援營隊隊輔、活動執行與庶務，鼓勵跨功能組歷練。',
    },
    {
      label: '青少年學員',
      value: get('學員（青少年界）'),
      color: '#8b5cf6',
      heroText: `${get('學員（青少年界）')} 位`,
      heroTitle: '青少年界道苗',
      heroDesc: '參與志工服務體驗與常規學習，由學長姐陪伴關懷成長。',
    },
  ]
})
</script>

<template>
  <SlideShell
    kicker="06 · 幹部梯隊"
    title="幹部定位與雙人備位架構"
    right-note="點選層級檢視定位說明"
    footer-note="核心目標 3～5 位，已建立儲備核心梯隊"
  >
    <InteractiveBarSlide :items="tierItems" :max-value="rosterData.summary.formalCount" />
  </SlideShell>
</template>
