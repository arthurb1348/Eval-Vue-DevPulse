import { describe, expect, it } from 'vitest'
import { normalizeCveItem, useCveFeed } from '../useCveFeed.js'

describe('normalizeCveItem', () => {
    it('nettoie les espaces autour de l’identifiant et du titre', () => {
        const item = {
            id: ' CVE-2026-10421 ',
            title: ' Alerte Vue ',
            stack: 'Vue',
        }

        expect(normalizeCveItem(item)).toMatchObject({
            id: 'CVE-2026-10421',
            title: 'Alerte Vue',
            stack: 'Vue',
        })
    })

    it('écarte une fiche sans identifiant', () => {
        expect(normalizeCveItem({ title: 'Alerte Vue' })).toBeNull()
    })

    it('écarte une fiche dont le titre ne contient que des espaces', () => {
        expect(normalizeCveItem({ id: 'CVE-2026-10421', title: '   ' })).toBeNull()
    })

    it('écarte une entrée nulle sans déclencher d’erreur', () => {
        expect(normalizeCveItem(null)).toBeNull()
    })
})

describe('useCveFeed – critères de l’évaluation', () => {
    it('combine recherche et criticité et recalcule le compteur critique', () => {
        const feed = useCveFeed()

        // A small dataset keeps the test independent from the JSON file.
        feed.cves.value = [
            { id: 'CVE-2026-10001', title: 'Erreur Node', cvss: 9.0 },
            { id: 'CVE-2026-10002', title: 'Erreur Node', cvss: 8.9 },
            { id: 'CVE-2026-10003', title: 'Erreur Docker', cvss: 9.8 },
        ]

        feed.search.value = 'nOdE'
        feed.selectedSeverity.value = 'Critique'

        expect(feed.filteredCves.value.map((cve) => cve.id)).toEqual([
            'CVE-2026-10001',
        ])
        expect(feed.criticalCount.value).toBe(2)

        // The second Node alert now reaches the critical threshold.
        feed.cves.value[1].cvss = 9.0

        expect(feed.criticalCount.value).toBe(3)
        expect(feed.filteredCves.value.map((cve) => cve.id)).toEqual([
            'CVE-2026-10001',
            'CVE-2026-10002',
        ])
    })

    it('normalise un score hors limites et une stack inconnue', () => {
        const result = normalizeCveItem({
            id: 'CVE-2026-10004',
            title: 'Alerte importée',
            cvss: 12,
            stack: 'Inconnue',
        })

        expect(result).toMatchObject({
            id: 'CVE-2026-10004',
            cvss: 0,
            stack: 'Autre',
            description: 'Aucune description disponible.',
        })
    })
})