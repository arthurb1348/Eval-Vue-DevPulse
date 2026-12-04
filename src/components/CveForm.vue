<script setup>
import { computed, nextTick, ref } from 'vue'
import { ALLOWED_STACKS, isCveId } from '../composables/useCveFeed.js'
import { getDeclarationErrors } from '../utils/cveValidation.js'

const props = defineProps({
    existingIds: {
        type: Array,
        required: true,
        validator: (ids) => ids.every(isCveId),
    },
})

const emit = defineEmits({
    'add-cve': (cve) => Object.keys(getDeclarationErrors(cve)).length === 0,
})

function emptyForm() {
    return {
        id: '',
        title: '',
        cvss: '',
        stack: '',
        description: '',
    }
}

const form = ref(emptyForm())
const submitted = ref(false)

const errors = computed(() => {
    if (!submitted.value) return {}

    const result = getDeclarationErrors(form.value)

    if (!result.id && props.existingIds.includes(form.value.id)) {
        result.id = 'Une fiche utilise déjà cet identifiant.'
    }

    return result
})

async function submitForm(event) {
    const formElement = event.currentTarget
    submitted.value = true

    if (Object.keys(errors.value).length > 0) {
        await nextTick()
        formElement.querySelector('[aria-invalid="true"]')?.focus()
        return
    }

    emit('add-cve', { ...form.value })

    submitted.value = false
    form.value = emptyForm()
}
</script>

<template>
    <section>
        <h2>Déclarer une alerte interne</h2>

        <form novalidate @submit.prevent="submitForm">
            <p>Tous les champs sont obligatoires.</p>

            <div>
                <label for="alert-id">Identifiant CVE (ex. CVE-2026-12345)</label>
                <input
                    id="alert-id"
                    v-model.trim="form.id"
                    type="text"
                    required
                    :aria-invalid="Boolean(errors.id)"
                    :aria-describedby="errors.id ? 'alert-id-error' : undefined"
                />
                <p v-if="errors.id" id="alert-id-error">{{ errors.id }}</p>
            </div>

            <div>
                <label for="alert-title">Titre (5 caractères minimum)</label>
                <input
                    id="alert-title"
                    v-model.trim="form.title"
                    type="text"
                    required
                    :aria-invalid="Boolean(errors.title)"
                    :aria-describedby="errors.title ? 'alert-title-error' : undefined"
                />
                <p v-if="errors.title" id="alert-title-error">{{ errors.title }}</p>
            </div>

            <div>
                <label for="alert-cvss">Score CVSS (de 0 à 10)</label>
                <input
                    id="alert-cvss"
                    v-model.number="form.cvss"
                    type="number"
                    min="0"
                    max="10"
                    step="any"
                    required
                    :aria-invalid="Boolean(errors.cvss)"
                    :aria-describedby="errors.cvss ? 'alert-cvss-error' : undefined"
                />
                <p v-if="errors.cvss" id="alert-cvss-error">{{ errors.cvss }}</p>
            </div>

            <div>
                <label for="alert-stack">Stack</label>
                <select
                    id="alert-stack"
                    v-model="form.stack"
                    required
                    :aria-invalid="Boolean(errors.stack)"
                    :aria-describedby="errors.stack ? 'alert-stack-error' : undefined"
                >
                    <option value="" disabled>Choisir une stack</option>
                    <option v-for="stack in ALLOWED_STACKS" :key="stack" :value="stack">
                        {{ stack }}
                    </option>
                </select>
                <p v-if="errors.stack" id="alert-stack-error">{{ errors.stack }}</p>
            </div>

            <div>
                <label for="alert-description">Description technique</label>
                <textarea
                    id="alert-description"
                    v-model.trim="form.description"
                    required
                    :aria-invalid="Boolean(errors.description)"
                    :aria-describedby="errors.description ? 'alert-description-error' : undefined"
                ></textarea>
                <p v-if="errors.description" id="alert-description-error">
                    {{ errors.description }}
                </p>
            </div>

            <button type="submit">Déclarer l’alerte</button>
        </form>
    </section>
</template>