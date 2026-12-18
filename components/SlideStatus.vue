<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()

const statusItems = computed(() => {
  const s = rosterData.value.summary
  const total = Math.max(s.totalRegistered, 1)
  const pct = (n: number) => `${((n / total) * 100).toFixed(1)}%`
  const sectorParts = rosterData.value.sectors
    .filter(x => x.formal > 0)
    .map(x => `${x.key} ${x.formal} 位`)
  const sectorSummary = sectorParts.length > 0 ? `，包含${sectorParts.join('、')}` : ''

  const items = [
    {
      label: '已納入正式名冊',
      value: s.formalCount,
      color: '#e5a93b',
      heroText: `${s.formalCount} 位`,
      heroTitle: '已納入正式名冊',
      heroDesc: `占比 ${pct(s.formalCount)}。已正式編入幹部或學員名冊${sectorSummary}。`,
    },
    {
      label: '待聯繫',
      value: s.pendingContactCount,
      color: '#3b82f6',
      heroText: `${s.pendingContactCount} 位`,
      heroTitle: '待聯繫',
      heroDesc: `占比 ${pct(s.pendingContactCount)}。已由公壇提報推薦，正安排幹部進行初次關懷與面談。`,
    },
    {
      label: '已面談',
      value: s.interviewedCount,
      color: '#10b981',
      heroText: `${s.interviewedCount} 位`,
      heroTitle: '已面談',
      heroDesc: `占比 ${pct(s.interviewedCount)}。已完成初步面談，持續評估參與意願與後續安排。`,
    },
    {
      label: '暫緩 / 不納入',
      value: s.deferredCount,
      color: '#dc5353',
      heroText: `${s.deferredCount} 位`,
      heroTitle: '暫緩 / 不納入',
      heroDesc: `占比 ${pct(s.deferredCount)}。現階段因個人時間或規劃因素暫緩加入。`,
    },
  ]

  if ((s.otherStatusCount ?? 0) > 0) {
    const other = s.otherStatusCount ?? 0
    items.push({
      label: '其他 / 未填寫',
      value: other,
      color: '#64748b',
      heroText: `${other} 位`,
      heroTitle: '其他 / 未填寫',
      heroDesc: `占比 ${pct(other)}。試算表狀態欄尚未填寫或不在預設清單中，建議維護者檢視確認。`,
    })
  }

  return items
})
</script>

<template>
  <SlideShell
    kicker="05 · 推薦人才庫"
    :title="`審核與納入狀態（${rosterData.summary.totalRegistered} 位）`"
    right-note="點選長條檢視狀態說明"
    footer-note="點選圖表可互動檢視明細"
  >
    <InteractiveBarSlide :items="statusItems" :max-value="rosterData.summary.totalRegistered" />
  </SlideShell>
</template>
