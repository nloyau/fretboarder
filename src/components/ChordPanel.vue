<script setup>
import { computed } from 'vue'
import { useChordData } from '../composables/useChordData'

const {
  categories,
  getSuffixesByCategory,
  getDiatonicChords,
  keys,
} = useChordData()

const props = defineProps({
  selectedKey: { type: String, default: 'C' },
  selectedCategory: { type: String, default: 'simple' },
  selectedSuffix: { type: String, default: 'major' },
  currentVoicingIndex: { type: Number, default: 0 },
  totalVoicings: { type: Number, default: 0 },
  selectedDiatonicChordIndex: { type: Number, default: 0 },
  theme: { type: String, default: 'dark' },
  displayMode: { type: String, default: 'note' },
})

const emit = defineEmits([
  'select-category',
  'select-key',
  'select-suffix',
  'select-diatonic-chord',
  'prev-voicing',
  'next-voicing',
  'update:theme',
  'update:display-mode',
])

const categoryLabels = {
  simple: 'Accords simples',
  diatonic: 'Variante gammes',
  seventh: 'Accords 7e',
  extended: 'Accords enrichis',
}

const themeLabels = {
  dark: 'Sombre',
  wood: 'Bois',
  metal: 'Métal',
}

const categoryKeys = Object.keys(categoryLabels)

const suffixes = computed(() => {
  if (props.selectedCategory === 'diatonic') return []
  return getSuffixesByCategory(props.selectedCategory, props.selectedKey)
})

const diatonicChords = computed(() => {
  if (props.selectedCategory !== 'diatonic') return []
  return getDiatonicChords(props.selectedKey)
})

const voicingLabel = computed(() => {
  if (props.totalVoicings === 0) return ''
  return `${props.currentVoicingIndex + 1} / ${props.totalVoicings}`
})

const chordName = computed(() => {
  if (!props.selectedSuffix) return ''
  const suffixLabel = props.selectedSuffix === 'major' ? '' : props.selectedSuffix
  return `${props.selectedKey} ${suffixLabel}`
})
</script>

<template>
  <div class="panel">
    <div class="panel__row">
      <div class="panel__categories">
        <button
          v-for="cat in categoryKeys"
          :key="cat"
          class="panel__tab"
          :class="{ 'panel__tab--active': selectedCategory === cat }"
          @click="emit('select-category', cat)"
        >
          {{ categoryLabels[cat] }}
        </button>
      </div>

      <div class="panel__settings">
        <div class="panel__theme-group">
          <button
            v-for="(tLabel, tKey) in themeLabels"
            :key="tKey"
            class="panel__theme-btn"
            :class="{ 'panel__theme-btn--active': theme === tKey }"
            @click="emit('update:theme', tKey)"
          >
            {{ tLabel }}
          </button>
        </div>

        <button
          class="panel__mode-btn"
          @click="emit('update:display-mode', displayMode === 'note' ? 'function' : 'note')"
        >
          {{ displayMode === 'note' ? 'Notes' : 'Fonctions' }}
        </button>
      </div>
    </div>

    <template v-if="selectedCategory !== 'diatonic'">
      <div class="panel__section">
        <div class="panel__label">Tonalité</div>
        <div class="panel__keys">
          <button
            v-for="note in keys"
            :key="note"
            class="panel__key"
            :class="{ 'panel__key--active': selectedKey === note }"
            @click="emit('select-key', note)"
          >
            {{ note }}
          </button>
        </div>
      </div>

      <div class="panel__section">
        <div class="panel__label">Type d'accord</div>
        <div class="panel__suffixes">
          <button
            v-for="suffix in suffixes"
            :key="suffix"
            class="panel__suffix"
            :class="{ 'panel__suffix--active': selectedSuffix === suffix }"
            @click="emit('select-suffix', suffix)"
          >
            {{ suffix }}
          </button>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="panel__section">
        <div class="panel__label">Gamme</div>
        <div class="panel__keys">
          <button
            v-for="note in keys"
            :key="note"
            class="panel__key"
            :class="{ 'panel__key--active': selectedKey === note }"
            @click="emit('select-key', note)"
          >
            {{ note }}
          </button>
        </div>
      </div>

      <div class="panel__section">
        <div class="panel__label">Accords diatoniques</div>
        <div class="panel__diatonic">
          <button
            v-for="(chord, i) in diatonicChords"
            :key="i"
            class="panel__diatonic-chord"
            :class="{
              'panel__diatonic-chord--active': selectedDiatonicChordIndex === i,
              'panel__diatonic-chord--disabled': !chord.hasPositions,
            }"
            :disabled="!chord.hasPositions"
            @click="emit('select-diatonic-chord', chord)"
          >
            <span class="panel__diatonic-roman">{{ chord.roman }}</span>
            <span class="panel__diatonic-name">{{ chord.key }}{{ chord.suffix === 'major' ? '' : ' ' + chord.suffix }}</span>
          </button>
        </div>
      </div>
    </template>

    <div v-if="totalVoicings > 0" class="panel__voicing">
      <button
        class="panel__voicing-btn"
        :disabled="currentVoicingIndex <= 0"
        @click="emit('prev-voicing')"
      >
        ◀
      </button>
      <span class="panel__voicing-label">{{ chordName }} — {{ voicingLabel }}</span>
      <button
        class="panel__voicing-btn"
        :disabled="currentVoicingIndex >= totalVoicings - 1"
        @click="emit('next-voicing')"
      >
        ▶
      </button>
    </div>
  </div>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.panel__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.panel__categories {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.panel__tab {
  padding: 7px 16px;
  border: 1px solid var(--border-color, #333);
  border-radius: 6px;
  background: var(--bg-tertiary, #1e1e2a);
  color: var(--text-secondary, #999);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
}

.panel__tab:hover {
  background: var(--bg-hover, #2a2a3e);
  color: var(--text-primary, #ccc);
}

.panel__tab--active {
  background: var(--tab-active, #3b82f6);
  color: #fff;
  border-color: var(--tab-active, #3b82f6);
}

.panel__settings {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.panel__theme-group {
  display: flex;
  gap: 3px;
  background: var(--bg-secondary, #1a1a28);
  border-radius: 6px;
  padding: 3px;
}

.panel__theme-btn {
  padding: 5px 10px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary, #888);
  font-size: 11px;
  cursor: pointer;
  transition: all 0.15s;
}

.panel__theme-btn:hover {
  color: var(--text-primary, #ccc);
}

.panel__theme-btn--active {
  background: var(--suffix-active, #6366f1);
  color: #fff;
}

.panel__mode-btn {
  padding: 5px 12px;
  border: 1px solid var(--border-color, #444);
  border-radius: 6px;
  background: transparent;
  color: var(--text-secondary, #aaa);
  font-size: 11px;
  cursor: pointer;
  transition: all 0.15s;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.panel__mode-btn:hover {
  background: var(--bg-hover, #2a2a3e);
  color: var(--text-primary, #ddd);
}

.panel__section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.panel__label {
  font-size: 11px;
  color: var(--text-secondary, #666);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.panel__keys {
  display: flex;
  gap: 3px;
  flex-wrap: wrap;
}

.panel__key {
  padding: 5px 10px;
  border: 1px solid var(--border-color, #333);
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary, #888);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
  font-family: monospace;
}

.panel__key:hover {
  background: var(--bg-hover, #2a2a3e);
  color: var(--text-primary, #ccc);
}

.panel__key--active {
  background: var(--tab-active, #3b82f6);
  color: #fff;
  border-color: var(--tab-active, #3b82f6);
}

.panel__suffixes {
  display: flex;
  gap: 3px;
  flex-wrap: wrap;
}

.panel__suffix {
  padding: 5px 12px;
  border: 1px solid var(--border-color, #333);
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary, #888);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
  font-family: monospace;
}

.panel__suffix:hover {
  background: var(--bg-hover, #2a2a3e);
  color: var(--text-primary, #ccc);
}

.panel__suffix--active {
  background: var(--suffix-active, #6366f1);
  color: #fff;
  border-color: var(--suffix-active, #6366f1);
}

.panel__diatonic {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.panel__diatonic-chord {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 14px;
  border: 1px solid var(--border-color, #333);
  border-radius: 6px;
  background: var(--bg-tertiary, #1e1e2a);
  color: var(--text-secondary, #999);
  cursor: pointer;
  transition: all 0.15s;
  min-width: 62px;
}

.panel__diatonic-chord:hover {
  background: var(--bg-hover, #2a2a3e);
  border-color: var(--text-secondary, #555);
}

.panel__diatonic-chord--active {
  background: var(--suffix-active, #6366f1);
  color: #fff;
  border-color: var(--suffix-active, #6366f1);
}

.panel__diatonic-chord--disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.panel__diatonic-roman {
  font-size: 14px;
  font-weight: 700;
}

.panel__diatonic-name {
  font-size: 10px;
  opacity: 0.85;
}

.panel__voicing {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 10px;
  border-radius: 8px;
  background: var(--voicing-bg, #1a1a28);
}

.panel__voicing-btn {
  padding: 6px 14px;
  border: 1px solid var(--border-color, #444);
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary, #aaa);
  cursor: pointer;
  font-size: 14px;
  transition: all 0.15s;
}

.panel__voicing-btn:hover:not(:disabled) {
  background: var(--bg-hover, #2a2a3e);
  border-color: var(--text-primary, #666);
}

.panel__voicing-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.panel__voicing-label {
  font-size: 14px;
  color: var(--text-primary, #ccc);
  font-weight: 500;
}
</style>
