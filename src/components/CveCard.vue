<script setup>
import { computed } from 'vue'
import { isCveId } from '../composables/useCveFeed.js'
import { isDisplayableCve } from '../utils/cveValidation.js'

const props = defineProps({
    cve: {
        type: Object,
        required: true,
        validator: isDisplayableCve,
    },
    pinned: {
        type: Boolean,
        required: true,
        validator: (value) => typeof value === 'boolean',
    },
})

const emit = defineEmits({
    'toggle-pin': isCveId,
})

const severity = computed(() => {
    if (props.cve.cvss >= 9) return 'Critique'
    if (props.cve.cvss >= 7) return 'Élevée'
    return 'Modérée'
})
</script>

<template>
    <article>
        <h3>{{ cve.title }}</h3>
        <p>{{ cve.id }} · {{ cve.stack }}</p>

        <p>
            <span class="severity-badge">{{ severity }}</span>
            CVSS {{ cve.cvss.toFixed(1) }}
        </p>

        <p>{{ cve.description }}</p>

        <button
            type="button"
            :aria-label="`À patcher pour ${cve.id}`"
            :aria-pressed="pinned"
            @click="emit('toggle-pin', cve.id)"
        >
            <span v-if="pinned" aria-hidden="true">✓</span>
            À patcher
        </button>
    </article>
</template>

<style scoped>
.severity-badge {
    display: inline-block;
    padding: 0.1rem 0.5rem;
    border: 1px solid currentColor;
    border-radius: 1rem;
    font-weight: 600;
}

button[aria-pressed='true'] {
    font-weight: 700;
}
</style>