<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()

const colors = ['#e5a93b', '#3b82f6', '#10b981', '#8b5cf6', '#64748b', '#64748b', '#64748b']

const tabs = computed(() => {
  const s = rosterData.value.summary
  const sortedTotal = [...rosterData.value.temples].sort((a, b) => b.total - a.total)
  const sortedFormal = [...rosterData.value.temples].sort((a, b) => b.formal - a.formal)

  return [
    {
      id: 'all',
      label: `全部推薦名單 (${s.totalRegistered} 位)`,
      items: sortedTotal.map((t, i) => ({ label: t.temple, value: t.total, color: colors[i % colors.length] })),
    },
    {
      id: 'formal',
      label: `已納入正式名冊 (${s.formalCount} 位)`,
      items: sortedFormal.map((t, i) => ({ label: t.temple, value: t.formal, color: colors[i % colors.length] })),
    },
  ]
})

const footer = computed(() => {
  const top = [...rosterData.value.temples].sort((a, b) => b.total - a.total)[0]
  const inactive = rosterData.value.summary.totalTemples - rosterData.value.summary.activeTemples
  return `${top?.temple || '宏禮壇'}為主要來源（推薦 ${top?.total ?? 0} 位、正式 ${top?.formal ?? 0} 位）；尚有 ${inactive} 個公壇待開拓`
})
</script>

<template>
  <SlideShell
    kicker="07 · 公壇來源"
    title="各公壇推薦與正式人數"
    right-note="切換檢視「全部推薦」與「正式名冊」"
    :footer-note="footer"
  >
    <TabBarChart :tabs="tabs" />
  </SlideShell>
</template>
