<script setup>
import { ref, computed } from 'vue'
import { useChordData } from '../composables/useChordData'
import MiniFretboard from './MiniFretboard.vue'
import {
  NOTES, STRING_SETS, ROMAN_NUMERALS, DEGREE_COLORS, SCALE_TYPES,
  SCALES, SCALE_CATEGORIES, MODE_LABELS, CADENCE_GENRES, CADENCE_PATTERNS, getCadenceChord,
  INSTRUMENTS,
} from '../lib/music'

const {
  categories,
  getSuffixesByCategory,
  getDiatonicChords,
  hasChord,
  getKeys,
  getAllSuffixes,
} = useChordData()

const keys = computed(() => getKeys(props.instrument))

const props = defineProps({
  selectedKey: { type: String, default: 'C' },
  selectedCategory: { type: String, default: 'simple' },
  selectedSuffix: { type: String, default: 'major' },
  scaleType: { type: String, default: 'major' },
  currentVoicingIndex: { type: Number, default: 0 },
  totalVoicings: { type: Number, default: 0 },
  selectedDiatonicChordIndex: { type: Number, default: 0 },
  theme: { type: String, default: 'dark' },
  displayMode: { type: String, default: 'note' },
  viewMode: { type: String, default: 'position' },
  intervalFilter: { type: String, default: 'all' },
  stringSetId: { type: String, default: 'all' },
  cagedEnabled: { type: Boolean, default: false },
  cagedShape: { type: String, default: '' },
  showCircle: { type: Boolean, default: false },
  selectedMode: { type: String, default: '' },
  cadenceId: { type: String, default: '' },
  cadenceChordIndex: { type: Number, default: 0 },
  cadenceGenre: { type: String, default: 'all' },
  scaleCategory: { type: String, default: 'all' },
  displayKey: { type: String, default: 'C' },
  displaySuffix: { type: String, default: 'major' },
  instrument: { type: String, default: 'guitar' },
  fretboardScale: { type: Number, default: 1 },
})

const sectionOpen = ref({ selection: false, visualisation: false, outils: false, aide: false })

function toggleSection(name) {
  sectionOpen.value[name] = !sectionOpen.value[name]
}

const isChordMode = computed(() =>
  props.selectedCategory !== 'diatonic' && props.selectedCategory !== 'harmonization' && props.selectedCategory !== 'cadences' && props.selectedCategory !== 'board'
)

const notification = ref('')
let notifTimer = null

function notify(msg) {
  notification.value = msg
  clearTimeout(notifTimer)
  notifTimer = setTimeout(() => { notification.value = '' }, 2200)
}

const STORAGE_KEY = 'fretboarder-favorites'
const favorites = ref(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'))

function addFavorite(key, suffix) {
  if (favorites.value.some(f => f.key === key && f.suffix === suffix)) {
    notify('Déjà dans le board')
    return
  }
  favorites.value.push({ id: Date.now(), key, suffix })
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites.value))
  notify('✓ Ajouté au board')
}

function removeFavorite(id) {
  favorites.value = favorites.value.filter(f => f.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites.value))
}

function clearBoard() {
  favorites.value = []
  localStorage.removeItem(STORAGE_KEY)
}

function printBoard() {
  window.print()
}

function selectFavorite(key, suffix) {
  emit('select-favorite', key, suffix)
}

const transpose = ref(0)

function transposeNote(note, steps) {
  const i = NOTES.indexOf(note)
  return i >= 0 ? NOTES[(i + steps + 12) % 12] : note
}

const transposedFavorites = computed(() =>
  favorites.value.map(fav => ({
    ...fav,
    transposedKey: transposeNote(fav.key, transpose.value),
  }))
)

const emit = defineEmits([
  'select-category',
  'select-key',
  'select-suffix',
  'select-diatonic-chord',
  'prev-voicing',
  'next-voicing',
  'update:theme',
  'update:display-mode',
  'update:view-mode',
  'update:interval-filter',
  'update:string-set-id',
  'update:scale-type',
  'update:caged-enabled',
  'update:show-circle',
  'update:selected-mode',
  'update:cadence-genre',
  'update:scale-category',
  'select-cadence',
  'prev-cadence-chord',
  'next-cadence-chord',
  'select-substitution',
  'select-favorite',
  'update:instrument',
  'update:fretboard-scale',
])

const categoryLabels = {
  simple: 'Accords simples',
  seventh: 'Accords 7e',
  extended: 'Accords enrichis',
  diatonic: 'Variante gammes',
  harmonization: 'Harmonisation',
  cadences: 'Cadences',
  board: 'Board',
}

const themeLabels = {
  dark: 'Sombre',
  wood: 'Bois',
  metal: 'Métal',
  light: 'Clair',
}

const categoryKeys = ['simple', 'seventh', 'extended', 'diatonic', 'harmonization', 'cadences', 'board']

const suffixes = computed(() => {
  if (props.selectedCategory === 'diatonic' || props.selectedCategory === 'harmonization' || props.selectedCategory === 'board') return []
  return getSuffixesByCategory(props.selectedCategory, props.selectedKey, props.instrument)
})

const diatonicChords = computed(() => {
  if (props.selectedCategory !== 'diatonic') return []
  return getDiatonicChords(props.selectedKey, props.scaleType, false, props.instrument)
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

const useSevenths = computed(() =>
  props.intervalFilter === 'tetrad' || props.intervalFilter === 'all'
)

const degreeLegend = computed(() => {
  if (props.selectedCategory !== 'harmonization') return []
  const chords = getDiatonicChords(props.selectedKey, props.scaleType, useSevenths.value, props.instrument)
  return chords.map((chord, i) => ({
    roman: chord.roman,
    color: DEGREE_COLORS[i],
    label: `${chord.key}${chord.suffix === 'major' ? '' : ' ' + chord.suffix}`,
    function: chord.function,
    hasPositions: chord.hasPositions,
  }))
})

const substitutions = computed(() => {
  let key, suffix
  if (isChordMode.value) {
    key = props.selectedKey
    suffix = props.selectedSuffix
  } else if (props.selectedCategory === 'diatonic') {
    const c = diatonicChords.value[props.selectedDiatonicChordIndex]
    if (!c) return []
    key = c.key
    suffix = c.suffix
  } else {
    return []
  }
  if (!suffix) return []
  const rootIdx = NOTES.indexOf(key)
  const res = []

  const hc = (k, s) => hasChord(k, s, props.instrument)

  if (suffix === 'major' && hc(key, 'minor'))
    res.push({ type: 'Parallèle mineur', key, suffix: 'minor' })
  if (suffix === 'minor' && hc(key, 'major'))
    res.push({ type: 'Parallèle majeur', key, suffix: 'major' })

  if (suffix === 'maj7' && hc(key, 'm7'))
    res.push({ type: 'Parallèle mineur 7', key, suffix: 'm7' })
  if (suffix === 'm7' && hc(key, 'maj7'))
    res.push({ type: 'Parallèle majeur 7', key, suffix: 'maj7' })
  if (suffix === '7' && hc(key, 'm7b5'))
    res.push({ type: 'Demi-diminué', key, suffix: 'm7b5' })
  if (suffix === 'm7b5' && hc(key, '7'))
    res.push({ type: 'Dominante 7', key, suffix: '7' })

  if ((suffix === 'major' || suffix === 'maj7')) {
    const rs = suffix === 'major' ? 'minor' : 'm7'
    const ri = (rootIdx + 9) % 12
    const rk = NOTES[ri]
    if (hc(rk, rs))
      res.push({ type: 'Relatif mineur', key: rk, suffix: rs })
  }
  if ((suffix === 'minor' || suffix === 'm7')) {
    const rs = suffix === 'minor' ? 'major' : 'maj7'
    const ri = (rootIdx + 3) % 12
    const rk = NOTES[ri]
    if (hc(rk, rs))
      res.push({ type: 'Relatif majeur', key: rk, suffix: rs })
  }

  if (suffix === '7') {
    const ti = (rootIdx + 6) % 12
    const tk = NOTES[ti]
    if (hc(tk, '7'))
      res.push({ type: 'Substitution tritonique', key: tk, suffix: '7' })
  }

  return res
})

const scaleTypeKeys = Object.keys(SCALE_TYPES)
const modeKeys = Object.keys(MODE_LABELS)
const scaleCategoryKeys = ['all', ...Object.keys(SCALE_CATEGORIES)]
const cadenceGenreKeys = Object.keys(CADENCE_GENRES)

const filteredScales = computed(() => {
  return Object.entries(SCALES).filter(([id, s]) => {
    if (props.scaleCategory === 'all') return true
    return s.category === props.scaleCategory
  })
})

const filteredCadences = computed(() => {
  return Object.entries(CADENCE_PATTERNS).filter(([id, pat]) => {
    if (props.cadenceGenre === 'all') return true
    return pat.genres && pat.genres.includes(props.cadenceGenre)
  })
})

const cadenceChords = computed(() => {
  if (props.selectedCategory !== 'cadences' || !props.cadenceId) return []
  const pattern = CADENCE_PATTERNS[props.cadenceId]
  if (!pattern) return []
  return pattern.chords.map(c => getCadenceChord(props.selectedKey, c.degree, c.suffix, c.offset || 0))
})

function handleViewMode(mode) {
  if (props.selectedCategory === 'harmonization') {
    emit('update:view-mode', mode + '-harmonization')
  } else {
    emit('update:view-mode', mode)
  }
}
</script>

<template>
  <div class="panel">

    <!-- Catégories -->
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

    <!-- Barre d'outils transverses -->
    <div class="panel__toolbar">
      <button
        class="panel__tb-btn"
        @click="emit('update:display-mode', displayMode === 'note' ? 'function' : 'note')"
      >{{ displayMode === 'note' ? 'Notes' : 'Fonctions' }}</button>
      <button
        class="panel__tb-btn"
        :class="{ 'panel__tb-btn--active': showCircle }"
        @click="emit('update:show-circle', !showCircle)"
      >Cercle</button>
      <span class="panel__tb-sep"></span>
      <button
        class="panel__tb-btn panel__tb-btn--sm"
        style="color: #f59e0b"
        @click="addFavorite(props.displayKey, props.displaySuffix)"
      >☆ Board</button>
      <span class="panel__tb-sep"></span>
      <button
        v-for="(inst, iid) in INSTRUMENTS"
        :key="iid"
        class="panel__tb-btn panel__tb-btn--sm"
        :class="{ 'panel__tb-btn--active': props.instrument === iid }"
        @click="emit('update:instrument', iid)"
      >{{ inst.label }}</button>
      <span class="panel__tb-sep"></span>
      <button
        v-for="(tLabel, tKey) in themeLabels"
        :key="tKey"
        class="panel__tb-btn panel__tb-btn--sm"
        :class="{ 'panel__tb-btn--active': theme === tKey }"
        @click="emit('update:theme', tKey)"
      >{{ tLabel }}</button>
      <span class="panel__tb-sep"></span>
      <label class="panel__tb-range">
        <span class="panel__tb-range-label">Taille</span>
        <input
          type="range"
          min="0.5"
          max="1.5"
          step="0.05"
          :value="fretboardScale"
          @input="emit('update:fretboard-scale', parseFloat($event.target.value))"
        />
        <span class="panel__tb-range-val">{{ Math.round(fretboardScale * 100) }}%</span>
      </label>
    </div>

    <!-- ============ SÉLECTION ============ -->
    <div class="panel__accordion" v-if="isChordMode">
      <div class="panel__acc-hd" @click="toggleSection('selection')">
        <span class="panel__acc-ico">🎵</span> Sélection
        <span class="panel__acc-fl" :class="{ on: sectionOpen.selection }">▶</span>
      </div>
      <div class="panel__acc-bd" v-show="sectionOpen.selection">
        <div class="panel__section">
          <div class="panel__label">Tonalité</div>
          <div class="panel__keys">
            <button
              v-for="note in keys"
              :key="note"
              class="panel__key"
              :class="{ 'panel__key--active': selectedKey === note }"
              @click="emit('select-key', note)"
            >{{ note }}</button>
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
            >{{ suffix }}</button>
          </div>
        </div>
        <div v-if="totalVoicings > 0" class="panel__section">
          <div class="panel__voicing-nav">
            <button
              class="panel__voicing-btn"
              :disabled="currentVoicingIndex <= 0"
              @click="emit('prev-voicing')"
            >◀</button>
            <span class="panel__voicing-label">
              {{ chordName }}<span v-if="cagedShape" class="panel__caged-badge">Forme {{ cagedShape }}</span>
              — {{ voicingLabel }}
            </span>
            <button
              class="panel__voicing-btn"
              :disabled="currentVoicingIndex >= totalVoicings - 1"
              @click="emit('next-voicing')"
            >▶</button>
          </div>
        </div>

        <div v-if="substitutions.length" class="panel__section">
          <div class="panel__label">Substitutions</div>
          <div class="panel__keys">
            <button
              v-for="(sub, si) in substitutions"
              :key="si"
              class="panel__key panel__sub"
              @click="emit('select-substitution', sub.key, sub.suffix)"
            >
              <span class="panel__sub-chord">{{ sub.key }}{{ sub.suffix === 'major' ? '' : ' ' + sub.suffix }}</span>
              <span class="panel__sub-type">{{ sub.type }}</span>
            </button>
          </div>
        </div>

      </div>
    </div>

    <!-- ============ GRILLE HARMONIQUE (diatonique / harmonisation) ============ -->
    <div class="panel__accordion" v-if="selectedCategory === 'diatonic' || selectedCategory === 'harmonization'">
      <div class="panel__acc-hd" @click="toggleSection('selection')">
        <span class="panel__acc-ico">🎵</span> Grille harmonique
        <span class="panel__acc-fl" :class="{ on: sectionOpen.selection }">▶</span>
      </div>
      <div class="panel__acc-bd" v-show="sectionOpen.selection">
        <div class="panel__section">
          <div class="panel__label">Tonalité</div>
          <div class="panel__keys">
            <button
              v-for="note in keys"
              :key="note"
              class="panel__key"
              :class="{ 'panel__key--active': selectedKey === note }"
              @click="emit('select-key', note)"
            >{{ note }}</button>
          </div>
        </div>
        <div class="panel__section">
          <div class="panel__label">Type de gamme</div>
          <div class="panel__keys">
            <button
              v-for="stKey in scaleTypeKeys"
              :key="stKey"
              class="panel__key"
              :class="{ 'panel__key--active': scaleType === stKey }"
              @click="emit('update:scale-type', stKey)"
            >{{ SCALE_TYPES[stKey].name }}</button>
          </div>
        </div>
        <template v-if="selectedCategory === 'diatonic'">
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
        <template v-if="selectedCategory === 'harmonization'">
          <div class="panel__section">
            <div class="panel__label">Degrés — {{ selectedKey }}</div>
            <div class="panel__legend">
              <div
                v-for="d in degreeLegend"
                :key="d.roman"
                class="panel__legend-item"
                :class="{ 'panel__legend-item--disabled': !d.hasPositions }"
              >
                <span class="panel__legend-dot" :style="{ background: d.color }"></span>
                <span class="panel__legend-roman">{{ d.roman }}</span>
                <span class="panel__legend-name">{{ d.label }}</span>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- ============ CADENCES ============ -->
    <div class="panel__accordion" v-if="selectedCategory === 'cadences'">
      <div class="panel__acc-hd panel__acc-hd--open">
        <span class="panel__acc-ico">🎸</span> Cadences
        <span class="panel__acc-fl on">▶</span>
      </div>
      <div class="panel__acc-bd">
        <div class="panel__section">
          <div class="panel__label">Tonalité</div>
          <div class="panel__keys">
            <button
              v-for="note in keys"
              :key="note"
              class="panel__key"
              :class="{ 'panel__key--active': selectedKey === note }"
              @click="emit('select-key', note)"
            >{{ note }}</button>
          </div>
        </div>
        <div class="panel__section">
          <div class="panel__label">Style</div>
          <div class="panel__keys">
            <button
              class="panel__key"
              :class="{ 'panel__key--active': cadenceGenre === 'all' }"
              @click="emit('update:cadence-genre', 'all')"
            >Tous</button>
            <button
              v-for="(genre, gid) in CADENCE_GENRES"
              :key="gid"
              class="panel__key"
              :class="{ 'panel__key--active': cadenceGenre === gid }"
              @click="emit('update:cadence-genre', gid)"
            >{{ genre.label }}</button>
          </div>
        </div>
        <div class="panel__section">
          <div class="panel__label">Cadence</div>
          <div class="panel__keys">
            <button
              v-for="[pid, pat] in filteredCadences"
              :key="pid"
              class="panel__key"
              :class="{ 'panel__key--active': cadenceId === pid }"
              @click="emit('select-cadence', pid)"
            >{{ pat.label }}</button>
          </div>
        </div>
        <div v-if="cadenceId && cadenceChords.length" class="panel__section">
          <div class="panel__label">Accords — {{ CADENCE_PATTERNS[cadenceId]?.roman }}</div>
          <div class="panel__diatonic">
            <button
              v-for="(ch, ci) in cadenceChords"
              :key="ci"
              class="panel__diatonic-chord"
              :class="{ 'panel__diatonic-chord--active': cadenceChordIndex === ci }"
              @click="emit('select-cadence', cadenceId, ci)"
            >
              <span class="panel__diatonic-roman">{{ ch.key }}</span>
              <span class="panel__diatonic-name">{{ ch.suffix === 'major' ? '' : ch.suffix }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ============ BOARD ============ -->
    <div class="panel__accordion" v-if="selectedCategory === 'board'">
      <div class="panel__acc-hd panel__acc-hd--open">
        <span class="panel__acc-ico">📋</span> Board
        <span class="panel__acc-fl on">▶</span>
      </div>
      <div class="panel__acc-bd">
        <div class="panel__section">
          <div class="panel__board-actions">
            <span class="panel__label">{{ favorites.length }} accord{{ favorites.length > 1 ? 's' : '' }}</span>
            <button
              v-if="favorites.length"
              class="panel__key"
              @click="printBoard"
            >🖨️ Imprimer</button>
            <button
              v-if="favorites.length"
              class="panel__key"
              @click="clearBoard"
            >🗑️ Tout effacer</button>
          </div>
        </div>

        <div v-if="favorites.length" class="panel__section">
          <div class="panel__label">Transposition</div>
          <div class="panel__keys">
            <button
              class="panel__key"
              :disabled="transpose <= -6"
              @click="transpose--"
            >−</button>
            <span class="panel__transpo-val">{{ transpose > 0 ? '+' : '' }}{{ transpose }}</span>
            <button
              class="panel__key"
              :disabled="transpose >= 6"
              @click="transpose++"
            >+</button>
            <button
              class="panel__key"
              @click="transpose = 0"
            >Reset</button>
          </div>
        </div>

        <div v-if="!favorites.length" class="panel__board-empty">
          Aucun accord sauvegardé. Utilisez <strong>☆ Ajouter au board</strong> depuis la sélection.
        </div>

        <div v-else class="panel__board-grid">
          <div
            v-for="fav in transposedFavorites"
            :key="fav.id"
            class="panel__board-card"
            @click="selectFavorite(fav.transposedKey, fav.suffix)"
          >
            <div class="panel__board-card-hd">
              <span class="panel__board-card-name">{{ fav.transposedKey }}{{ fav.suffix === 'major' ? '' : ' ' + fav.suffix }}</span>
              <span v-if="transpose !== 0" class="panel__board-card-orig">{{ fav.key }}{{ fav.suffix === 'major' ? '' : ' ' + fav.suffix }}</span>
              <button
                class="panel__board-card-del"
                @click.stop="removeFavorite(fav.id)"
              >✕</button>
            </div>
            <MiniFretboard
              :chord-key="fav.transposedKey"
              :chord-suffix="fav.suffix"
              :instrument="props.instrument"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- ============ AFFICHAGE ============ -->
    <div class="panel__accordion" v-if="selectedCategory !== 'cadences' && selectedCategory !== 'board'">
      <div class="panel__acc-hd" @click="toggleSection('visualisation')">
        <span class="panel__acc-ico">🎨</span> Affichage
        <span class="panel__acc-fl" :class="{ on: sectionOpen.visualisation }">▶</span>
      </div>
      <div class="panel__acc-bd" v-show="sectionOpen.visualisation">
        <div class="panel__section">
          <div class="panel__label">Vue</div>
          <div class="panel__keys">
            <button
              class="panel__key"
              :class="{ 'panel__key--active': viewMode === 'position' }"
              @click="emit('update:view-mode', 'position')"
            >Position</button>
            <button
              class="panel__key"
              :class="{ 'panel__key--active': viewMode === 'full' }"
              @click="emit('update:view-mode', 'full')"
            >Plein manche</button>
          </div>
        </div>
        <div class="panel__section">
          <div class="panel__label">Filtre d'intervalles</div>
          <div class="panel__keys">
            <button
              class="panel__key"
              :class="{ 'panel__key--active': intervalFilter === 'triad' }"
              @click="emit('update:interval-filter', 'triad')"
            >Triade</button>
            <button
              class="panel__key"
              :class="{ 'panel__key--active': intervalFilter === 'tetrad' }"
              @click="emit('update:interval-filter', 'tetrad')"
            >Tétrade</button>
            <button
              class="panel__key"
              :class="{ 'panel__key--active': intervalFilter === 'all' }"
              @click="emit('update:interval-filter', 'all')"
            >Tout</button>
          </div>
        </div>
        <div class="panel__section">
          <div class="panel__label">Jeu de cordes</div>
          <div class="panel__keys">
            <button
              v-for="ss in STRING_SETS"
              :key="ss.id"
              class="panel__key"
              :class="{ 'panel__key--active': stringSetId === ss.id }"
              @click="emit('update:string-set-id', ss.id)"
            >{{ ss.label }}</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ============ OUTILS ============ -->
    <div class="panel__accordion" v-if="isChordMode">
      <div class="panel__acc-hd" @click="toggleSection('outils')">
        <span class="panel__acc-ico">🛠️</span> Outils
        <span class="panel__acc-fl" :class="{ on: sectionOpen.outils }">▶</span>
      </div>
      <div class="panel__acc-bd" v-show="sectionOpen.outils">
        <div class="panel__section">
          <div class="panel__label">Mode / Gamme</div>
          <div class="panel__keys">
            <button
              class="panel__key"
              :class="{ 'panel__key--active': scaleCategory === 'all' }"
              @click="emit('update:scale-category', 'all')"
            >Tous</button>
            <button
              v-for="(cat, cid) in SCALE_CATEGORIES"
              :key="cid"
              class="panel__key"
              :class="{ 'panel__key--active': scaleCategory === cid }"
              @click="emit('update:scale-category', cid)"
            >{{ cat.label }}</button>
          </div>
          <div class="panel__keys panel__keys--wrap" style="margin-top: 8px">
            <button
              class="panel__key"
              :class="{ 'panel__key--active': selectedMode === '' }"
              @click="emit('update:selected-mode', '')"
            >Aucun</button>
            <button
              v-for="[skey, s] in filteredScales"
              :key="skey"
              class="panel__key"
              :class="{ 'panel__key--active': selectedMode === skey }"
              @click="emit('update:selected-mode', skey)"
            >{{ s.label }}</button>
          </div>
        </div>
        <div class="panel__section">
          <div class="panel__label">Options</div>
          <div class="panel__keys">
            <button
              class="panel__key"
              :class="{ 'panel__key--active': cagedEnabled }"
              @click="emit('update:caged-enabled', !cagedEnabled)"
            >CAGED</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ============ AIDE ============ -->
    <div class="panel__accordion">
      <div class="panel__acc-hd" @click="toggleSection('aide')">
        <span class="panel__acc-ico">❓</span> Aide
        <span class="panel__acc-fl" :class="{ on: sectionOpen.aide }">▶</span>
      </div>
      <div class="panel__acc-bd" v-show="sectionOpen.aide">
        <details class="panel__help-details">
          <summary class="panel__help-summary">🎼 Harmonisation</summary>
          <p class="panel__help-text">
            L'harmonisation construit les accords de chaque degré d'une gamme en empilant des tierces.
            La vue <strong>Harmonisation</strong> affiche les 7 degrés avec leurs accords diatoniques
            (triades ou tétrades selon le filtre d'intervalles).
          </p>
          <button class="panel__key" @click="emit('select-category', 'harmonization')">
            → Voir l'harmonisation
          </button>
        </details>

        <details class="panel__help-details">
          <summary class="panel__help-summary">🔄 Substitution</summary>
          <p class="panel__help-text">
            La substitution remplace un accord par un autre de fonction similaire&nbsp;:
          </p>
          <ul class="panel__help-list">
            <li><strong>Parallèle</strong>&nbsp;: même fondamentale, qualité différente (C ↔ Cm, C7 ↔ Cm7b5)</li>
            <li><strong>Relatif</strong>&nbsp;: relatif mineur (C → Am) ou majeur (Am → C)</li>
            <li><strong>Tritonique</strong>&nbsp;: pour les dominantes 7 (G7 ↔ Db7)</li>
          </ul>
          <p class="panel__help-text">
            Les substitutions disponibles s'affichent sous l'accord sélectionné.
          </p>
        </details>

        <details class="panel__help-details">
          <summary class="panel__help-summary">🎸 Cadences</summary>
          <p class="panel__help-text">
            Une cadence est une progression d'accords qui structure un morceau.
            L'onglet <strong>Cadences</strong> propose plus de 30 motifs répartis par genre
            (classique, jazz, pop, blues, rock, funk, gospel…).
          </p>
          <button class="panel__key" @click="emit('select-category', 'cadences')">
            → Voir les cadences
          </button>
        </details>
      </div>
    </div>

    <!-- Toast -->
    <Transition name="toast">
      <div v-if="notification" class="panel__toast">{{ notification }}</div>
    </Transition>

  </div>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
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

/* Toolbar */
.panel__toolbar {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  padding: 8px 0;
}

.panel__tb-btn {
  padding: 4px 10px;
  border: 1px solid var(--border-color, #444);
  border-radius: 5px;
  background: transparent;
  color: var(--text-secondary, #aaa);
  font-size: 11px;
  cursor: pointer;
  transition: all 0.15s;
}

.panel__tb-btn:hover {
  background: var(--bg-hover, #2a2a3e);
  color: var(--text-primary, #ddd);
}

.panel__tb-btn--active {
  background: var(--tab-active, #3b82f6);
  color: #fff;
  border-color: var(--tab-active, #3b82f6);
}

.panel__tb-btn--sm {
  font-size: 10px;
  padding: 3px 8px;
}

.panel__tb-sep {
  width: 1px;
  height: 18px;
  background: var(--border-color, #333);
}

.panel__tb-range {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  color: var(--text-secondary, #aaa);
}

.panel__tb-range-label {
  white-space: nowrap;
}

.panel__tb-range input[type="range"] {
  width: 64px;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: var(--border-color, #444);
  border-radius: 2px;
  cursor: pointer;
  margin: 0;
}

.panel__tb-range input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--tab-active, #3b82f6);
  border: none;
  cursor: pointer;
}

.panel__tb-range input[type="range"]::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--tab-active, #3b82f6);
  border: none;
  cursor: pointer;
}

.panel__tb-range-val {
  min-width: 32px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

/* Accordéon */
.panel__accordion {
  margin-bottom: 6px;
}

.panel__acc-hd {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 6px;
  background: var(--bg-tertiary, #1e1e2a);
  border: 1px solid var(--border-color, #333);
  cursor: pointer;
  user-select: none;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary, #ccc);
  transition: background 0.15s;
}

.panel__acc-hd:hover {
  background: var(--bg-hover, #2a2a3e);
}

.panel__acc-ico {
  font-size: 15px;
  line-height: 1;
}

.panel__acc-fl {
  margin-left: auto;
  font-size: 10px;
  color: var(--text-secondary, #666);
  transition: transform 0.2s;
}

.panel__acc-fl.on {
  transform: rotate(90deg);
}

.panel__acc-bd {
  padding: 10px 12px 6px;
  display: flex;
  flex-direction: column;
  gap: 10px;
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

.panel__keys--wrap {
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

.panel__legend {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.panel__legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 6px;
  background: var(--bg-tertiary, #1e1e2a);
  border: 1px solid var(--border-color, #333);
}

.panel__legend-item--disabled {
  opacity: 0.35;
}

.panel__legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.panel__legend-roman {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary, #ccc);
}

.panel__legend-name {
  font-size: 10px;
  color: var(--text-secondary, #888);
}

.panel__voicing-nav {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 14px;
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
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 6px;
}

.panel__caged-badge {
  font-size: 11px;
  font-weight: 700;
  color: var(--tab-active, #3b82f6);
  background: rgba(59, 130, 246, 0.12);
  padding: 2px 8px;
  border-radius: 4px;
  letter-spacing: 0.3px;
}

.panel__sub {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 12px;
  min-width: 60px;
  cursor: pointer;
}

.panel__sub:hover {
  border-color: var(--suffix-active, #6366f1);
}

.panel__sub-chord {
  font-size: 13px;
  font-weight: 700;
}

.panel__sub-type {
  font-size: 9px;
  opacity: 0.7;
}

/* Board */

.panel__board-btn {
  width: 100%;
  padding: 8px;
  border: 1px dashed var(--border-color, #555);
  border-radius: 6px;
  background: transparent;
  color: var(--text-secondary, #aaa);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
}

.panel__board-btn:hover {
  border-color: var(--suffix-active, #6366f1);
  color: var(--text-primary, #ddd);
  background: rgba(99, 102, 241, 0.08);
}

.panel__board-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel__board-actions .panel__label {
  margin-right: auto;
}

.panel__board-empty {
  font-size: 12px;
  color: var(--text-secondary, #666);
  padding: 14px 0;
  line-height: 1.6;
}

.panel__board-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.panel__board-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 10px 6px;
  border-radius: 8px;
  background: var(--bg-tertiary, #1e1e2a);
  border: 1px solid var(--border-color, #333);
  min-width: 100px;
  cursor: pointer;
  transition: border-color 0.15s;
}

.panel__board-card:hover {
  border-color: var(--suffix-active, #6366f1);
}

.panel__board-card-hd {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.panel__board-card-name {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary, #ccc);
}

.panel__board-card-orig {
  font-size: 9px;
  color: var(--text-secondary, #555);
  text-decoration: line-through;
}

.panel__board-card-del {
  margin-left: auto;
  padding: 2px 6px;
  border: none;
  border-radius: 3px;
  background: transparent;
  color: var(--text-secondary, #666);
  cursor: pointer;
  font-size: 11px;
  line-height: 1;
}

.panel__board-card-del:hover {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
}

.panel__transpo-val {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  font-size: 14px;
  font-weight: 700;
  font-family: monospace;
  color: var(--text-primary, #ccc);
}

/* Aide */

.panel__help-details {
  margin-bottom: 8px;
  border: 1px solid var(--border-color, #333);
  border-radius: 6px;
  overflow: hidden;
}

.panel__help-summary {
  padding: 8px 10px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary, #ccc);
  background: var(--bg-tertiary, #1e1e2a);
  user-select: none;
}

.panel__help-summary:hover {
  background: var(--bg-hover, #2a2a3e);
}

.panel__help-text {
  padding: 6px 10px 4px;
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-secondary, #999);
}

.panel__help-list {
  margin: 4px 0;
  padding: 0 10px 4px 24px;
  font-size: 12px;
  color: var(--text-secondary, #999);
  line-height: 1.6;
}

.panel__help-details .panel__key {
  margin: 4px 10px 8px;
}

.panel__toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  padding: 10px 20px;
  border-radius: 8px;
  background: #22c55e;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  z-index: 1000;
  pointer-events: none;
  box-shadow: 0 4px 16px rgba(0,0,0,0.4);
}

.toast-enter-active { transition: all 0.25s ease-out; }
.toast-leave-active { transition: all 0.2s ease-in; }
.toast-enter-from { opacity: 0; transform: translateX(-50%) translateY(16px); }
.toast-leave-to { opacity: 0; transform: translateX(-50%) translateY(8px); }

@media (max-width: 768px) {
  .panel__tab {
    padding: 5px 10px;
    font-size: 11px;
  }

  .panel__tb-btn {
    padding: 3px 7px;
    font-size: 10px;
  }

  .panel__tb-btn--sm {
    padding: 2px 6px;
    font-size: 9px;
  }

  .panel__key {
    padding: 4px 7px;
    font-size: 11px;
  }

  .panel__suffix {
    padding: 4px 8px;
    font-size: 11px;
  }

  .panel__diatonic-chord {
    padding: 6px 10px;
    min-width: 50px;
  }

  .panel__diatonic-roman {
    font-size: 12px;
  }

  .panel__acc-hd {
    padding: 6px 10px;
    font-size: 12px;
  }

  .panel__acc-bd {
    padding: 8px 10px 4px;
  }

  .panel__board-card {
    padding: 8px;
  }

  .panel__board-card-name {
    font-size: 12px;
  }
}
</style>
