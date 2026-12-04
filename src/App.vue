<script setup>
import { computed, ref } from 'vue'
import { useCveFeed } from './composables/useCveFeed.js'
import CveCard from './components/CveCard.vue'
import CveForm from './components/CveForm.vue'

const { cves, pinnedIds, togglePin } = useCveFeed()

const existingIds = computed(() => cves.value.map((cve) => cve.id))

function addCve(cve) {
  const publishedAt = new Date().toISOString().slice(0, 10)

  cves.value.unshift({
    ...cve,
    publishedAt,
  })
}

const search = ref('')
const selectedSeverity = ref('Toutes')
const selectedStack = ref('Toutes')
const onlyPinned = ref(false)

const filteredCves = computed(() => {
  const query = search.value.trim().toLowerCase()

  return cves.value.filter((cve) => {
    const matchesSearch =
      cve.id.toLowerCase().includes(query) ||
      cve.title.toLowerCase().includes(query)

    const matchesSeverity =
      selectedSeverity.value === 'Toutes' ||
      (selectedSeverity.value === 'Critique' && cve.cvss >= 9) ||
      (selectedSeverity.value === 'Élevée' && cve.cvss >= 7 && cve.cvss < 9) ||
      (selectedSeverity.value === 'Modérée' && cve.cvss < 7)

    const matchesStack =
      selectedStack.value === 'Toutes' || cve.stack === selectedStack.value

    const matchesPinned =
      !onlyPinned.value || pinnedIds.value.includes(cve.id)

    return matchesSearch && matchesSeverity && matchesStack && matchesPinned
  })
})

const displayedCount = computed(() => filteredCves.value.length)

const criticalCount = computed(() => {
  return cves.value.filter((cve) => cve.cvss >= 9).length
})

const pinnedCount = computed(() => {
  return cves.value.filter((cve) => pinnedIds.value.includes(cve.id)).length
})

function resetFilters() {
  search.value = ''
  selectedSeverity.value = 'Toutes'
  selectedStack.value = 'Toutes'
  onlyPinned.value = false
}
</script>

<template>
  <main>
    <h1>DevPulse</h1>
    <CveForm :existing-ids="existingIds" @add-cve="addCve" />

    <section>
      <h2>Vue d’ensemble</h2>
      <ul>
        <li>CVE affichées : {{ displayedCount }}</li>
        <li>CVE critiques : {{ criticalCount }}</li>
        <li>À patcher : {{ pinnedCount }}</li>
      </ul>
    </section>
    <section>
      <h2>Filtres</h2>

      <label for="cve-search">Rechercher par identifiant ou titre</label>
      <input id="cve-search" v-model="search" type="search" />

      <label for="cve-severity">Sévérité</label>
      <select id="cve-severity" v-model="selectedSeverity">
        <option>Toutes</option>
        <option>Critique</option>
        <option>Élevée</option>
        <option>Modérée</option>
      </select>

      <label for="cve-stack">Stack</label>
      <select id="cve-stack" v-model="selectedStack">
        <option>Toutes</option>
        <option>Vue</option>
        <option>Node.js</option>
        <option>Docker</option>
        <option>SQL</option>
        <option>Autre</option>
      </select>

      <input id="only-pinned" v-model="onlyPinned" type="checkbox" />
      <label for="only-pinned">Afficher uniquement les CVE à patcher</label>
    </section>
    <section v-if="filteredCves.length === 0">
      <h2>Aucun résultat</h2>
      <p>Aucune CVE ne correspond aux filtres sélectionnés.</p>
      <button type="button" @click="resetFilters">
        Réinitialiser les filtres
      </button>
    </section>
    <section v-else>
      <h2>Vulnérabilités</h2>

      <CveCard
        v-for="cve in filteredCves"
        :key="cve.id"
        :cve="cve"
        :pinned="pinnedIds.includes(cve.id)"
        @toggle-pin="togglePin"
      />
    </section>
  </main>
</template>
