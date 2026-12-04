import { ALLOWED_STACKS, isCveId } from '../composables/useCveFeed.js'

function isNonEmptyText(value) {
    return typeof value === 'string' && value.trim().length > 0
}

function isValidScore(value) {
    return Number.isFinite(value) && value >= 0 && value <= 10
}

export function isDisplayableCve(cve) {
    return (
        isCveId(cve?.id) &&
        isNonEmptyText(cve.title) &&
        isValidScore(cve.cvss) &&
        ALLOWED_STACKS.includes(cve.stack) &&
        isNonEmptyText(cve.description)
    )
}

export function getDeclarationErrors(cve) {
    const errors = {}

    if (!isCveId(cve?.id)) {
        errors.id = 'Saisis un identifiant au format CVE-2026-10421.'
    }

    if (typeof cve?.title !== 'string' || cve.title.trim().length < 5) {
        errors.title = 'Saisis un titre d’au moins 5 caractères.'
    }

    if (!isValidScore(cve?.cvss)) {
        errors.cvss = 'Saisis un score numérique compris entre 0 et 10.'
    }

    if (!ALLOWED_STACKS.includes(cve?.stack)) {
        errors.stack = 'Sélectionne une stack dans la liste.'
    }

    if (!isNonEmptyText(cve?.description)) {
        errors.description = 'Renseigne une description technique.'
    }

    return errors
}