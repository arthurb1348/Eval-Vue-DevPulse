import { ref, watch, computed } from 'vue'
import rawCves from '../data/cves.json'

export const ALLOWED_STACKS = ['Vue', 'Node.js', 'Docker', 'SQL', 'Autre']

/**
 * Checks whether a value matches the CVE-YYYY-NNNNN format.
 * @param {unknown} value - The value to check.
 * @returns {boolean} True if the identifier is valid.
 */
export function isCveId(value) {
    return typeof value === 'string' && /^CVE-\d{4}-\d{5}$/.test(value)
}

/**
 * Cleans a raw CVE record and applies safe defaults to invalid fields.
 * @param {unknown} item - The raw record from the feed.
 * @returns {object|null} The cleaned record, or null if its ID or title is invalid.
 */
export function normalizeCveItem(item) {
    if (item === null || typeof item !== 'object' || Array.isArray(item)) {
        return null
    }

    const id = typeof item.id === 'string' ? item.id.trim() : ''
    const title = typeof item.title === 'string' ? item.title.trim() : ''

    if (!isCveId(id) || title === '') return null

    const isValidCvss = Number.isFinite(item.cvss) && item.cvss >= 0 && item.cvss <= 10
    const cvss = isValidCvss ? item.cvss : 0
    const stack = ALLOWED_STACKS.includes(item.stack) ? item.stack : 'Autre'

    const description =
        typeof item.description === 'string' && item.description.trim() !== ''
            ? item.description.trim()
            : 'Aucune description disponible.'

    const cve = { id, title, cvss, stack, description }

    if (typeof item.publishedAt === 'string') {
        cve.publishedAt = item.publishedAt
    }

    return cve
    }

const STORAGE_KEY = 'devpulse-pinned-ids'

/**
 * Reads pinned CVE identifiers from local storage.
 * @returns {string[]} Saved identifiers, or an empty array if storage is invalid.
 */
function loadPinnedIds() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY)

        if (saved === null) return []

        const ids = JSON.parse(saved)

        if (!Array.isArray(ids)) return []

        const areIdsValid = ids.every((id) => typeof id === 'string' && id.trim() !== '')
        return areIdsValid ? ids : []
    } catch {
        return []
    }
}

const pinnedIds = ref(loadPinnedIds())

watch(pinnedIds, (ids) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
    } catch {}
})

/**
 * Loads the CVE feed and exposes reactive filters, counters and pinned alerts.
 * @returns {object} The feed state, computed results and pin action.
 */
export function useCveFeed() {
    const normalizedCves = rawCves
        .map(normalizeCveItem)
        .filter((cve) => cve !== null)

    const cves = ref(normalizedCves)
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

    /**
     * Adds or removes a CVE identifier from the pinned list.
     * @param {string} id - The CVE identifier to toggle.
     * @returns {void}
     */
    function togglePin(id) {
        if (pinnedIds.value.includes(id)) {
            pinnedIds.value = pinnedIds.value.filter((pinnedId) => pinnedId !== id)
        } else {
            pinnedIds.value = [...pinnedIds.value, id]
        }
    }

    return {
        cves,
        pinnedIds,
        togglePin,
        search,
        selectedSeverity,
        selectedStack,
        onlyPinned,
        filteredCves,
        displayedCount,
        criticalCount,
        pinnedCount,
    }
}