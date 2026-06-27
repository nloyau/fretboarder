<script setup>
import { ref, computed, watch } from 'vue'
import Fretboard from './components/Fretboard.vue'
import ChordPanel from './components/ChordPanel.vue'
import { useChordData } from './composables/useChordData'

const { getPositions, getSuffixesByCategory } = useChordData()

const selectedKey = ref('C')
const selectedCategory = ref('simple')
const selectedSuffix = ref('major')
const currentVoicingIndex = ref(0)
const selectedDiatonicChordIndex = ref(0)

const positions = computed(() => {
  return getPositions(selectedKey.value, selectedSuffix.value)
})

const currentPosition = computed(() => {
  if (positions.value.length === 0) return null
  const idx = Math.min(currentVoicingIndex.value, positions.value.length - 1)
  return positions.value[idx] || null
})

function selectCategory(category) {
  selectedCategory.value = category
  currentVoicingIndex.value = 0
  const suffixes = getSuffixesByCategory(category, selectedKey.value)
  if (suffixes.length > 0 && !suffixes.includes(selectedSuffix.value)) {
    selectedSuffix.value = suffixes[0]
  }
}

function selectKey(key) {
  selectedKey.value = key
  currentVoicingIndex.value = 0
  const suffixes = getSuffixesByCategory(selectedCategory.value, key)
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

watch(selectedCategory, () => {
  if (selectedCategory.value !== 'diatonic') {
    const suffixes = getSuffixesByCategory(selectedCategory.value, selectedKey.value)
    if (suffixes.length > 0 && !suffixes.includes(selectedSuffix.value)) {
      selectedSuffix.value = suffixes[0]
    }
  }
})
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1 class="app-title">Fretboarder</h1>
      <span class="app-version">v0.1</span>
    </header>
    <main class="app-main">
      <section class="app-fretboard">
        <Fretboard
          :chord-key="selectedKey"
          :position="currentPosition"
        />
      </section>
      <section class="app-panel">
        <ChordPanel
          :selected-key="selectedKey"
          :selected-category="selectedCategory"
          :selected-suffix="selectedSuffix"
          :current-voicing-index="currentVoicingIndex"
          :total-voicings="positions.length"
          :selected-diatonic-chord-index="selectedDiatonicChordIndex"
          @select-category="selectCategory"
          @select-key="selectKey"
          @select-suffix="selectSuffix"
          @select-diatonic-chord="selectDiatonicChord"
          @prev-voicing="currentVoicingIndex--"
          @next-voicing="currentVoicingIndex++"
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
}

.app-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  border-bottom: 1px solid #2a2a3a;
}

.app-title {
  font-size: 18px;
  font-weight: 700;
  color: #e0e0e0;
  margin: 0;
}

.app-version {
  font-size: 11px;
  color: #555;
  font-family: monospace;
}

.app-main {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  flex: 1;
}

.app-fretboard {
  display: flex;
  justify-content: center;
}

.app-panel {
  max-width: 720px;
  margin: 0 auto;
  width: 100%;
}
</style>
