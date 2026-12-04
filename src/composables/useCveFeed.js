import { ref, watch } from 'vue'
import rawCves from '../data/cves.json'

export const ALLOWED_STACKS = ['Vue', 'Node.js', 'Docker', 'SQL', 'Autre']

export function isCveId(value) {
    return typeof value === 'string' && /^CVE-\d{4}-\d{5}$/.test(value)
}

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

export function useCveFeed() {
    const normalizedCves = rawCves
        .map(normalizeCveItem)
        .filter((cve) => cve !== null)

    const cves = ref(normalizedCves)

    function togglePin(id) {
        if (pinnedIds.value.includes(id)) {
            pinnedIds.value = pinnedIds.value.filter((pinnedId) => pinnedId !== id)
        } else {
            pinnedIds.value = [...pinnedIds.value, id]
        }
    }

    return { cves, pinnedIds, togglePin }
}