<script setup>
import { computed } from 'vue'
import { NOTES, DIATONIC_INTERVALS, SCALE_TYPES } from '../lib/music'

const props = defineProps({
  selectedKey: { type: String, default: 'C' },
  scaleType: { type: String, default: 'major' },
})

const R = 300

const MAJOR_KEYS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F']

const ENHARMONIC = { 'C#': 1, Db: 1, 'D#': 3, Eb: 3, 'F#': 6, Gb: 6, 'G#': 8, Ab: 8, 'A#': 10, Bb: 10 }

function noteIndex(name) {
  const i = NOTES.indexOf(name)
  return i >= 0 ? i : (ENHARMONIC[name] ?? -1)
}

function circlePos(name) {
  const i = noteIndex(name)
  return i >= 0 ? (i * 7) % 12 : -1
}

const isMinor = computed(() => {
  const type = SCALE_TYPES[props.scaleType]
  return type ? type.qualities[0] !== 'major' : false
})

const rootName = computed(() => {
  return isMinor.value ? props.selectedKey.slice(0, -1) : props.selectedKey
})

const rotation = computed(() => {
  const idx = MAJOR_KEYS.indexOf(rootName.value)
  return idx >= 0 ? -idx * 30 : 0
})

const degreeMap = computed(() => {
  const type = SCALE_TYPES[props.scaleType] || SCALE_TYPES.major
  const rootIdx = noteIndex(rootName.value)
  if (rootIdx < 0) return []
  const map = new Array(12).fill('')
  for (let d = 0; d < 7; d++) {
    const noteIdx = (rootIdx + type.intervals[d]) % 12
    const pos = (noteIdx * 7) % 12
    map[pos] = type.roman[d]
  }
  return map
})

const MINOR_KEYS = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm']
const DIM_CHORDS = ['Bdim', 'F#dim', 'C#dim', 'G#dim', 'D#dim', 'A#dim', 'Fdim', 'Cdim', 'Gdim', 'Ddim', 'Adim', 'Edim']

const RINGS = [
  { inner: 255, outer: 300, label: 278, fontSize: 22, labelKey: 'major' },
  { inner: 210, outer: 255, label: 233, fontSize: 14, labelKey: 'minor' },
  { inner: 160, outer: 210, label: 185, fontSize: 11, labelKey: 'dim' },
  { inner: 110, outer: 160, label: 135, fontSize: 11, labelKey: 'staff' },
  { inner: 55, outer: 110, label: 82, fontSize: 10, labelKey: 'roman' },
]

const NOTE_HEADS = [
  [0, 2], [1, 2], [2, 3], [3, 1], [4, 1], [5, 2],
  [6, 3], [7, 0], [8, 1], [9, 2], [10, 3], [11, 0],
]

const BASE = [
  '#FFD700', '#66BB6A', '#26C6DA', '#42A5F5', '#78909C', '#BDBDBD',
  '#AB47BC', '#8D6E63', '#EF5350', '#FF7043', '#FFA726', '#FFCA28',
]

function darken(hex, f) {
  const r = Math.round(parseInt(hex.slice(1, 3), 16) * f + 255 * (1 - f))
  const g = Math.round(parseInt(hex.slice(3, 5), 16) * f + 255 * (1 - f))
  const b = Math.round(parseInt(hex.slice(5, 7), 16) * f + 255 * (1 - f))
  return `rgb(${r},${g},${b})`
}

const FACTORS = [1.0, 0.80, 0.55, 0.35, 0.90]
const COLORS = FACTORS.map(f => BASE.map(c => darken(c, f)))

function sector(innerR, outerR, startDeg, endDeg) {
  const s = (startDeg * Math.PI) / 180
  const e = (endDeg * Math.PI) / 180
  const x1 = innerR * Math.cos(s)
  const y1 = innerR * Math.sin(s)
  const x2 = innerR * Math.cos(e)
  const y2 = innerR * Math.sin(e)
  const x3 = outerR * Math.cos(e)
  const y3 = outerR * Math.sin(e)
  const x4 = outerR * Math.cos(s)
  const y4 = outerR * Math.sin(s)
  return `M ${x1},${y1} A ${innerR},${innerR} 0 0 1 ${x2},${y2} L ${x3},${y3} A ${outerR},${outerR} 0 0 0 ${x4},${y4} Z`
}

function textPos(r, i) {
  const a = ((i * 30 - 90) * Math.PI) / 180
  return { x: r * Math.cos(a), y: r * Math.sin(a) }
}

function rotatedTextPos(r, i, rot) {
  const a = ((i * 30 - 90 + rot) * Math.PI) / 180
  return { x: r * Math.cos(a), y: r * Math.sin(a) }
}


</script>

<template>
  <svg
    :viewBox="`-${R} -${R} ${2 * R} ${2 * R}`"
    class="circle-of-fifths"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g :transform="`rotate(${rotation})`">
      <g v-for="s in 12" :key="'rings-' + s" :transform="`rotate(${s * 30 - 90})`">
        <path
          v-for="(ring, ri) in RINGS"
          :key="'r' + ri"
          :d="sector(ring.inner, ring.outer, -15, 15)"
          :fill="COLORS[ri][s - 1]"
          stroke="rgba(255,255,255,0.4)"
          stroke-width="0.7"
        />
      </g>

      <g v-for="s in 12" :key="'staff-' + s">
        <circle
          :cx="textPos(120 + NOTE_HEADS[s - 1][1] * 8, s - 1).x"
          :cy="textPos(120 + NOTE_HEADS[s - 1][1] * 8, s - 1).y"
          r="3" fill="#222"
        />
      </g>
    </g>

    <g v-for="s in 12" :key="'major-' + s">
      <text
        :x="rotatedTextPos(RINGS[0].label, s - 1, rotation).x"
        :y="rotatedTextPos(RINGS[0].label, s - 1, rotation).y"
        text-anchor="middle" dominant-baseline="central"
        font-size="22" font-weight="700" fill="#fff"
        stroke="rgba(0,0,0,0.4)" stroke-width="2.5" paint-order="stroke fill"
        font-family="Helvetica Neue, Helvetica, Arial, sans-serif"
      >{{ MAJOR_KEYS[s - 1] }}</text>
    </g>

    <g v-for="s in 12" :key="'minor-' + s">
      <text
        :x="rotatedTextPos(RINGS[1].label, s - 1, rotation).x"
        :y="rotatedTextPos(RINGS[1].label, s - 1, rotation).y"
        text-anchor="middle" dominant-baseline="central"
        font-size="14" font-weight="600" fill="rgba(255,255,255,0.85)"
        stroke="rgba(0,0,0,0.35)" stroke-width="2" paint-order="stroke fill"
        font-family="Helvetica Neue, Helvetica, Arial, sans-serif"
      >{{ MINOR_KEYS[s - 1] }}</text>
    </g>

    <g v-for="s in 12" :key="'dim-' + s">
      <text
        :x="rotatedTextPos(RINGS[2].label, s - 1, rotation).x"
        :y="rotatedTextPos(RINGS[2].label, s - 1, rotation).y"
        text-anchor="middle" dominant-baseline="central"
        font-size="11" font-weight="500" fill="rgba(255,255,255,0.7)"
        stroke="rgba(0,0,0,0.3)" stroke-width="1.5" paint-order="stroke fill"
        font-family="Helvetica Neue, Helvetica, Arial, sans-serif"
      >{{ DIM_CHORDS[s - 1] }}</text>
    </g>

    <g v-for="s in 12" :key="'roman-' + s">
      <text
        v-if="degreeMap[s - 1]"
        :x="rotatedTextPos(RINGS[4].label, s - 1, rotation).x"
        :y="rotatedTextPos(RINGS[4].label, s - 1, rotation).y"
        text-anchor="middle" dominant-baseline="central"
        font-size="10" font-weight="700" fill="#444"
        stroke="rgba(255,255,255,0.5)" stroke-width="1.5" paint-order="stroke fill"
        font-family="Helvetica Neue, Helvetica, Arial, sans-serif"
      >{{ degreeMap[s - 1] }}</text>
    </g>

    <circle cx="0" cy="0" r="55" fill="#f5f0e8" stroke="rgba(255,255,255,0.8)" stroke-width="1.5" />
    <text x="0" y="-8" text-anchor="middle" dominant-baseline="central"
      font-size="12" font-weight="700" fill="#333"
      stroke="rgba(255,255,255,0.4)" stroke-width="1.5" paint-order="stroke fill"
      font-family="Helvetica Neue, Helvetica, Arial, sans-serif" letter-spacing="1.5">CIRCLE</text>
    <text x="0" y="6" text-anchor="middle" dominant-baseline="central"
      font-size="12" font-weight="700" fill="#333"
      stroke="rgba(255,255,255,0.4)" stroke-width="1.5" paint-order="stroke fill"
      font-family="Helvetica Neue, Helvetica, Arial, sans-serif" letter-spacing="1.5">OF FIFTHS</text>
    <text x="0" y="22" text-anchor="middle" dominant-baseline="central"
      font-size="8" font-weight="400" fill="#888"
      font-family="Helvetica Neue, Helvetica, Arial, sans-serif">Harmonious Guide</text>
  </svg>
</template>

<style scoped>
.circle-of-fifths {
  display: block;
  width: 100%;
  max-width: 580px;
  height: auto;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .circle-of-fifths {
    max-width: 100%;
    padding: 0 12px;
  }
}
</style>
