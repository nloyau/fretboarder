<script setup>
const R = 300

const MAJOR_KEYS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F']

const MODES = [
  { name: 'Ionien', abbr: 'Ion', shift: 0 },
  { name: 'Dorien', abbr: 'Dor', shift: 2 },
  { name: 'Phrygien', abbr: 'Phr', shift: 4 },
  { name: 'Lydien', abbr: 'Lyd', shift: 11 },
  { name: 'Mixolydien', abbr: 'Mix', shift: 1 },
  { name: 'Éolien', abbr: 'Aeo', shift: 3 },
  { name: 'Locrien', abbr: 'Loc', shift: 5 },
]

function modeNotes(i) {
  return MODES.map(m => MAJOR_KEYS[(i + m.shift) % 12])
}

const RINGS = [
  { inner: 255, outer: 300, label: 278, fontSize: 20, subSize: 7 },
  { inner: 215, outer: 255, label: 235, fontSize: 14, subSize: 6 },
  { inner: 180, outer: 215, label: 197, fontSize: 12, subSize: 6 },
  { inner: 145, outer: 180, label: 162, fontSize: 11, subSize: 5.5 },
  { inner: 110, outer: 145, label: 127, fontSize: 10, subSize: 5.5 },
  { inner: 75, outer: 110, label: 92, fontSize: 9, subSize: 5 },
  { inner: 40, outer: 75, label: 57, fontSize: 8, subSize: 5 },
]

const BASE = [
  '#FFD700', '#66BB6A', '#26C6DA', '#42A5F5', '#78909C', '#BDBDBD',
  '#AB47BC', '#8D6E63', '#EF5350', '#FF7043', '#FFA726', '#FFCA28',
]
const DIM = [
  1.0, 0.82, 0.70, 0.58, 0.46, 0.34, 0.22,
]
const COLORS = DIM.map((d, ri) =>
  BASE.map(c => {
    const r = parseInt(c.slice(1, 3), 16)
    const g = parseInt(c.slice(3, 5), 16)
    const b = parseInt(c.slice(5, 7), 16)
    const mix = (v) => Math.round(v * d + 255 * (1 - d))
    return `rgb(${mix(r)},${mix(g)},${mix(b)})`
  })
)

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

function textAngle(i) {
  const a = ((i * 30 - 90) % 360 + 360) % 360
  return a > 90 && a < 270 ? a + 180 : a
}
</script>

<template>
  <div class="circle-wrapper">
    <svg
      :viewBox="`-${R} -${R} ${2 * R} ${2 * R}`"
      class="circle-of-fifths"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g v-for="s in 12" :key="'rings-' + s" :transform="`rotate(${s * 30 - 90})`">
        <path
          v-for="(ring, ri) in RINGS"
          :key="'r' + ri"
          :d="sector(ring.inner, ring.outer, -15, 15)"
          :fill="COLORS[ri][s - 1]"
          stroke="rgba(255,255,255,0.45)"
          stroke-width="0.8"
        />
      </g>

      <g v-for="s in 12" :key="'notes-' + s">
        <template v-for="(note, ni) in modeNotes(s - 1)" :key="'n' + ni">
          <text
            :x="textPos(RINGS[ni].label, s - 1).x"
            :y="textPos(RINGS[ni].label, s - 1).y - 5"
            :transform="`rotate(${textAngle(s - 1)}, ${textPos(RINGS[ni].label, s - 1).x}, ${textPos(RINGS[ni].label, s - 1).y - 5})`"
            text-anchor="middle"
            dominant-baseline="central"
            :font-size="RINGS[ni].fontSize"
            font-weight="700"
            :fill="ni < 3 ? '#fff' : 'rgba(255,255,255,0.85)'"
            font-family="Helvetica Neue, Helvetica, Arial, sans-serif"
          >{{ note }}</text>
          <text
            :x="textPos(RINGS[ni].label, s - 1).x"
            :y="textPos(RINGS[ni].label, s - 1).y + 7"
            :transform="`rotate(${textAngle(s - 1)}, ${textPos(RINGS[ni].label, s - 1).x}, ${textPos(RINGS[ni].label, s - 1).y + 7})`"
            text-anchor="middle"
            dominant-baseline="central"
            :font-size="RINGS[ni].subSize"
            font-weight="500"
            :fill="ni < 3 ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.6)'"
            font-family="Helvetica Neue, Helvetica, Arial, sans-serif"
          >{{ MODES[ni].abbr }}</text>
        </template>
      </g>

      <circle cx="0" cy="0" r="40" fill="#f5f0e8" stroke="rgba(255,255,255,0.8)" stroke-width="1.5" />

      <text x="0" y="-10" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="700" fill="#333" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" letter-spacing="1.5">CIRCLE</text>
      <text x="0" y="4" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="700" fill="#333" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" letter-spacing="1.5">OF FIFTHS</text>
      <text x="0" y="18" text-anchor="middle" dominant-baseline="central" font-size="7" font-weight="400" fill="#888" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" letter-spacing="0.5">Harmonious Guide</text>
    </svg>

    <div class="mode-legend">
      <span v-for="(m, i) in MODES" :key="m.name" class="mode-legend__item">
        <span
          class="mode-legend__swatch"
          :style="{ background: COLORS[i][0] }"
        ></span>
        <span class="mode-legend__label">{{ m.name }}</span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.circle-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.circle-of-fifths {
  display: block;
  width: 100%;
  max-width: 580px;
  height: auto;
}

.mode-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  justify-content: center;
  padding: 6px 12px;
  border-radius: 6px;
  background: var(--bg-tertiary, #1e1e2a);
}

.mode-legend__item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.mode-legend__swatch {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}

.mode-legend__label {
  font-size: 11px;
  color: var(--text-secondary, #aaa);
  font-family: Helvetica Neue, Helvetica, Arial, sans-serif;
}
</style>
