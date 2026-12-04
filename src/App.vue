<script setup>
import { computed } from 'vue'
import { useCveFeed } from './composables/useCveFeed.js'

const { cves, pinnedIds } = useCveFeed()

const displayedCount = computed(() => cves.value.length)

const criticalCount = computed(() => {
  return cves.value.filter((cve) => cve.cvss >= 9).length
})

const pinnedCount = computed(() => {
  return cves.value.filter((cve) => pinnedIds.value.includes(cve.id)).length
})
</script>

<template>
  <main>
    <h1>DevPulse</h1>

    <section>
      <h2>Vue d’ensemble</h2>
      <ul>
        <li>CVE affichées : {{ displayedCount }}</li>
        <li>CVE critiques : {{ criticalCount }}</li>
        <li>À patcher : {{ pinnedCount }}</li>
      </ul>
    </section>
  </main>
</template>
