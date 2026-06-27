<script setup>
import { ref, computed, watch } from 'vue'
import Fretboard from './components/Fretboard.vue'
import HarmonizationView from './components/HarmonizationView.vue'
import CircleOfFifths from './components/CircleOfFifths.vue'
import HarmonicaView from './components/HarmonicaView.vue'
import ChordPanel from './components/ChordPanel.vue'
import { useChordData } from './composables/useChordData'
import { INSTRUMENTS, STRING_SETS, CADENCE_PATTERNS, getCadenceChord, detectCAGEDShape, NOTES } from './lib/music'

const { getPositions, getSuffixesByCategory, getDiatonicChords } = useChordData()

const PREF_KEY = 'fretboarder-prefs'

function loadPrefs() {
  try { return JSON.parse(localStorage.getItem(PREF_KEY)) || {} } catch { return {} }
}

function savePrefs() {
  localStorage.setItem(PREF_KEY, JSON.stringify({
    instrument: instrument.value,
    theme: theme.value,
    displayMode: displayMode.value,
    viewMode: viewMode.value,
    intervalFilter: intervalFilter.value,
    stringSetId: stringSetId.value,
    scaleType: scaleType.value,
    selectedKey: selectedKey.value,
    cagedEnabled: cagedEnabled.value,
    fretboardScale: fretboardScale.value,
  }))
}

const prefs = loadPrefs()

const instrument = ref(prefs.instrument || 'guitar')
const selectedKey = ref(prefs.selectedKey || 'C')
const selectedCategory = ref('simple')
const selectedSuffix = ref('major')
const scaleType = ref(prefs.scaleType || 'major')
const currentVoicingIndex = ref(0)
const selectedDiatonicChordIndex = ref(0)
const theme = ref(prefs.theme || 'dark')
const displayMode = ref(prefs.displayMode || 'note')
const viewMode = ref(prefs.viewMode || 'position')
const intervalFilter = ref(prefs.intervalFilter || 'all')
const stringSetId = ref(prefs.stringSetId || 'all')
const cagedEnabled = ref(prefs.cagedEnabled || false)
const fretboardScale = ref(prefs.fretboardScale || 1)
const cachedViewMode = ref(null)
const cagedShape = computed(() => {
  if (!cagedEnabled.value || !currentPosition.value) return null
  const rootIdx = NOTES.indexOf(selectedKey.value)
  return detectCAGEDShape(currentPosition.value, rootIdx)
})
const showCircle = ref(false)
const selectedMode = ref('')
const cadenceId = ref('')
const cadenceChordIndex = ref(0)
const cadenceGenre = ref('all')
const scaleCategory = ref('all')

const cadenceChordKey = computed(() => {
  if (selectedCategory.value !== 'cadences' || !cadenceId.value) return null
  const pattern = CADENCE_PATTERNS[cadenceId.value]
  if (!pattern) return null
  const ch = pattern.chords[cadenceChordIndex.value]
  if (!ch) return null
  return getCadenceChord(selectedKey.value, ch.degree, ch.suffix, ch.offset || 0).key
})

const cadenceChordSuffix = computed(() => {
  if (selectedCategory.value !== 'cadences' || !cadenceId.value) return null
  const pattern = CADENCE_PATTERNS[cadenceId.value]
  if (!pattern) return null
  const ch = pattern.chords[cadenceChordIndex.value]
  if (!ch) return null
  return getCadenceChord(selectedKey.value, ch.degree, ch.suffix, ch.offset || 0).suffix
})

const displayKey = computed(() => cadenceChordKey.value || selectedKey.value)
const displaySuffix = computed(() => cadenceChordSuffix.value || selectedSuffix.value)

const positions = computed(() => {
  return getPositions(displayKey.value, displaySuffix.value, instrument.value)
})

const currentPosition = computed(() => {
  if (positions.value.length === 0) return null
  const idx = Math.min(currentVoicingIndex.value, positions.value.length - 1)
  return positions.value[idx] || null
})

const stringSet = computed(() => {
  const found = STRING_SETS.find(s => s.id === stringSetId.value)
  return found ? found.strings : STRING_SETS[0].strings
})

const isHarmonica = computed(() => {
  const inst = INSTRUMENTS[instrument.value]
  return inst?.type === 'harmonica'
})

const effectiveViewMode = computed(() => {
  if (selectedCategory.value === 'harmonization') return 'harmonization'
  return viewMode.value
})

function selectCategory(category) {
  selectedCategory.value = category
  currentVoicingIndex.value = 0
  if (category === 'harmonization') {
    intervalFilter.value = 'triad'
    return
  }
  if (category === 'cadences') {
    viewMode.value = 'position'
    intervalFilter.value = 'all'
    selectCadence(Object.keys(CADENCE_PATTERNS)[0], 0)
    return
  }
  intervalFilter.value = 'all'
  viewMode.value = 'position'
  const suffixes = getSuffixesByCategory(category, selectedKey.value, instrument.value)
  if (suffixes.length > 0 && !suffixes.includes(selectedSuffix.value)) {
    selectedSuffix.value = suffixes[0]
  }
}

function selectKey(key) {
  selectedKey.value = key
  currentVoicingIndex.value = 0
  if (selectedCategory.value === 'cadences') {
    if (cadenceId.value) selectCadence(cadenceId.value, 0)
    return
  }
  if (selectedCategory.value === 'harmonization') return
  const suffixes = getSuffixesByCategory(selectedCategory.value, key, instrument.value)
  if (suffixes.length > 0 && !suffixes.includes(selectedSuffix.value)) {
    selectedSuffix.value = suffixes[0]
  }
}

function selectSuffix(suffix) {
  selectedSuffix.value = suffix
  currentVoicingIndex.value = 0
}

function selectDiatonicChord(chord) {
  selectedKey.value = chord.key
  selectedSuffix.value = chord.suffix
  currentVoicingIndex.value = 0
}

function selectSubstitution(key, suffix) {
  selectedKey.value = key
  selectedSuffix.value = suffix
  currentVoicingIndex.value = 0
}

function selectFavorite(key, suffix) {
  selectedKey.value = key
  selectedSuffix.value = suffix
  currentVoicingIndex.value = 0
}

function selectCadence(id, chordIdx) {
  cadenceId.value = id
  cadenceChordIndex.value = chordIdx ?? 0
  currentVoicingIndex.value = 0
}

function prevCadenceChord() {
  if (cadenceChordIndex.value > 0) {
    cadenceChordIndex.value--
    currentVoicingIndex.value = 0
  }
}

function nextCadenceChord() {
  const chords = CADENCE_PATTERNS[cadenceId.value]?.chords
  if (chords && cadenceChordIndex.value < chords.length - 1) {
    cadenceChordIndex.value++
    currentVoicingIndex.value = 0
  }
}

watch(selectedCategory, () => {
  if (selectedCategory.value !== 'diatonic' && selectedCategory.value !== 'harmonization' && selectedCategory.value !== 'cadences') {
    const suffixes = getSuffixesByCategory(selectedCategory.value, selectedKey.value, instrument.value)
    if (suffixes.length > 0 && !suffixes.includes(selectedSuffix.value)) {
      selectedSuffix.value = suffixes[0]
    }
  }
})

watch(instrument, (val, oldVal) => {
  if (INSTRUMENTS[val]?.type === 'harmonica') {
    if (selectedCategory.value === 'harmonization') {
      selectedCategory.value = 'simple'
    }
    showCircle.value = false
  }

  if (val === 'bass') {
    cachedViewMode.value = viewMode.value
    viewMode.value = 'full'
  } else if (oldVal === 'bass' && cachedViewMode.value) {
    viewMode.value = cachedViewMode.value
    cachedViewMode.value = null
  }
})

watch(
  [instrument, theme, displayMode, viewMode, intervalFilter, stringSetId, scaleType, selectedKey, cagedEnabled, fretboardScale],
  savePrefs,
  { immediate: false }
)
</script>

<template>
  <div class="app" :data-theme="theme">
    <header class="app-header">
      <h1 class="app-title">Fretboarder</h1>
      <span class="app-version">v1.5.2.0</span>
    </header>
    <main class="app-main">
      <section class="app-panel">
        <ChordPanel
          :selected-key="selectedKey"
          :selected-category="selectedCategory"
          :selected-suffix="selectedSuffix"
          :scale-type="scaleType"
          :current-voicing-index="currentVoicingIndex"
          :total-voicings="positions.length"
          :selected-diatonic-chord-index="selectedDiatonicChordIndex"
          :theme="theme"
          :display-mode="displayMode"
          :view-mode="effectiveViewMode"
          :interval-filter="intervalFilter"
          :string-set-id="stringSetId"
          :caged-enabled="cagedEnabled"
          :caged-shape="cagedShape"
          :show-circle="showCircle"
          :selected-mode="selectedMode"
          :cadence-id="cadenceId"
          :cadence-chord-index="cadenceChordIndex"
          :cadence-genre="cadenceGenre"
          :scale-category="scaleCategory"
          :display-key="displayKey"
          :display-suffix="displaySuffix"
          :fretboard-scale="fretboardScale"
          @update:fretboard-scale="fretboardScale = $event"
          @update:cadence-genre="cadenceGenre = $event"
          @update:scale-category="scaleCategory = $event"
          @select-category="selectCategory"
          @select-key="selectKey"
          @select-suffix="selectSuffix"
          @select-diatonic-chord="selectDiatonicChord"
          @prev-voicing="currentVoicingIndex--"
          @next-voicing="currentVoicingIndex++"
          @update:theme="theme = $event"
          @update:display-mode="displayMode = $event"
          @update:view-mode="viewMode = $event"
          @update:interval-filter="intervalFilter = $event"
          @update:string-set-id="stringSetId = $event"
          @update:scale-type="scaleType = $event"
          @update:caged-enabled="cagedEnabled = $event"
          @update:show-circle="showCircle = $event"
          @update:selected-mode="selectedMode = $event"
          @select-cadence="selectCadence"
          @prev-cadence-chord="prevCadenceChord"
          @next-cadence-chord="nextCadenceChord"
          @select-substitution="selectSubstitution"
          :instrument="instrument"
          @update:instrument="instrument = $event"
          @select-favorite="selectFavorite"
        />
      </section>
      <section class="app-fretboard">
        <CircleOfFifths
          v-if="showCircle"
          :selected-key="selectedKey"
          :scale-type="scaleType"
        />
        <HarmonicaView
          v-else-if="isHarmonica"
          :instrument="instrument"
          :chord-key="displayKey"
          :chord-suffix="displaySuffix"
          :interval-filter="intervalFilter"
          :display-mode="displayMode"
          :scale-mode="selectedMode"
        />
        <HarmonizationView
          v-else-if="selectedCategory === 'harmonization'"
          :selected-key="selectedKey"
          :scale-type="scaleType"
        />
        <HarmonizationView
          v-else-if="selectedCategory === 'harmonization'"
          :selected-key="selectedKey"
          :scale-type="scaleType"
          :display-mode="displayMode"
          :interval-filter="intervalFilter"
          :string-set="stringSet"
          :instrument="instrument"
        />
        <Fretboard
          v-else
          :chord-key="displayKey"
          :chord-suffix="displaySuffix"
          :position="currentPosition"
          :display-mode="displayMode"
          :view-mode="effectiveViewMode"
          :interval-filter="intervalFilter"
          :string-set="stringSet"
          :caged-enabled="cagedEnabled"
          :scale-mode="selectedMode"
          :instrument="instrument"
          :fretboard-scale="fretboardScale"
        />
      </section>
    </main>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--bg-primary, #14141e);
  color: var(--text-primary, #d0d0d0);
  transition: background 0.3s, color 0.3s;
}

.app-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 24px;
  border-bottom: 1px solid var(--header-border, #2a2a3a);
  background: var(--bg-secondary, #1a1a28);
}

.app-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary, #e0e0e0);
  margin: 0;
}

.app-version {
  font-size: 11px;
  color: var(--text-secondary, #555);
  font-family: monospace;
}

.app-main {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 20px 24px 32px;
  flex: 1;
}

.app-panel {
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
}

.app-fretboard {
  display: flex;
  justify-content: center;
}
</style>
