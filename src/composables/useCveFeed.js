const ALLOWED_STACKS = ['Vue', 'Node.js', 'Docker', 'SQL', 'Autre']

export function normalizeCveItem(item) {
    if (item === null || typeof item !== 'object' || Array.isArray(item)) {
        return null
    }

    const id = typeof item.id === 'string' ? item.id.trim() : ''
    const title = typeof item.title === 'string' ? item.title.trim() : ''

    if (id === '' || title === '') {
        return null
    }

    const isValidCvss = Number.isFinite(item.cvss) && item.cvss >= 0 && item.cvss <= 10

    const cvss = isValidCvss ? item.cvss : 0
    const stack = ALLOWED_STACKS.includes(item.stack) ? item.stack : 'Autre'

    const description =
        typeof item.description === 'string' && item.description.trim() !== ''
            ? item.description.trim()
            : 'Aucune description disponible.'

    return { id, title, stack, cvss, description }
}