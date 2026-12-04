import { describe, expect, it } from 'vitest'
import { normalizeCveItem } from '../useCveFeed.js'

describe('normalizeCveItem', () => {
    it('nettoie les espaces autour de l’identifiant et du titre', () => {
        const item = { id: ' DEMO-001 ', title: ' Alerte Vue ', stack: 'Vue' }

        expect(normalizeCveItem(item)).toMatchObject({
            id: 'DEMO-001',
            title: 'Alerte Vue',
            stack: 'Vue',
        })
    })

    it('écarte une fiche sans identifiant', () => {
        expect(normalizeCveItem({ title: 'Alerte Vue' })).toBeNull()
    })

    it('écarte une fiche dont le titre ne contient que des espaces', () => {
        expect(normalizeCveItem({ id: 'DEMO-001', title: '   ' })).toBeNull()
    })

    it('écarte une entrée nulle sans déclencher d’erreur', () => {
        expect(normalizeCveItem(null)).toBeNull()
    })
})