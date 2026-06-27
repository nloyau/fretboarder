<script setup>
const R = 300

const MAJOR_KEYS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F']

const MINOR_KEYS = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm']

const DIM_CHORDS = ['Bdim', 'F#dim', 'C#dim', 'G#dim', 'D#dim', 'A#dim', 'Fdim', 'Cdim', 'Gdim', 'Ddim', 'Adim', 'Edim']

const R1 = [250, 300]
const R2 = [200, 250]
const R3 = [150, 200]
const R4 = [100, 150]
const R5 = [50, 100]
const RC = 50

const STAFF_RADII = [108, 117, 125, 133, 142]

const ROMANS = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']

const RING1_COLORS = [
  '#FFD700', '#66BB6A', '#26C6DA', '#42A5F5', '#78909C', '#BDBDBD',
  '#AB47BC', '#8D6E63', '#EF5350', '#FF7043', '#FFA726', '#FFCA28',
]

const RING2_COLORS = [
  '#C8B100', '#388E3C', '#0097A7', '#1976D2', '#546E7A', '#9E9E9E',
  '#7B1FA2', '#5D4037', '#C62828', '#D84315', '#EF6C00', '#F9A825',
]

const RING3_COLORS = [
  '#BDB76B', '#2E7D32', '#00838F', '#1565C0', '#455A64', '#757575',
  '#6A1B9A', '#4E342E', '#B71C1C', '#BF360C', '#E65100', '#F57F17',
]

const RING4_COLORS = [
  '#A9A041', '#256D27', '#00695C', '#0D47A1', '#37474F', '#616161',
  '#4A148C', '#3E2723', '#8E0000', '#992200', '#B84C00', '#C67600',
]

const RING5_COLORS = [
  '#FFF8E1', '#E8F5E9', '#E0F7FA', '#E3F2FD', '#ECEFF1', '#F5F5F5',
  '#F3E5F5', '#EFEBE9', '#FFEBEE', '#FBE9E7', '#FFF3E0', '#FFF8E1',
]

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
  const a = ((i * 30 + 15 - 90) * Math.PI) / 180
  return { x: r * Math.cos(a), y: r * Math.sin(a) }
}

function textAngle(i) {
  const a = ((i * 30 + 15 - 90) % 360 + 360) % 360
  return a > 90 && a < 270 ? a + 180 : a
}

const noteHeads = [
  [0, 2], [1, 2], [2, 3], [3, 1], [4, 1], [5, 2],
  [6, 3], [7, 0], [8, 1], [9, 2], [10, 3], [11, 0],
]
</script>

<template>
  <svg
    :viewBox="`-${R} -${R} ${2 * R} ${2 * R}`"
    class="circle-of-fifths"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g v-for="(key, i) in MAJOR_KEYS" :key="'rings-' + key" :transform="`rotate(${i * 30 - 90})`">
      <path :d="sector(R1[0], R1[1], -15, 15)" :fill="RING1_COLORS[i]" stroke="rgba(255,255,255,0.5)" stroke-width="1" />
      <path :d="sector(R2[0], R2[1], -15, 15)" :fill="RING2_COLORS[i]" stroke="rgba(255,255,255,0.5)" stroke-width="1" />
      <path :d="sector(R3[0], R3[1], -15, 15)" :fill="RING3_COLORS[i]" stroke="rgba(255,255,255,0.5)" stroke-width="1" />
      <path :d="sector(R4[0], R4[1], -15, 15)" :fill="RING4_COLORS[i]" stroke="rgba(255,255,255,0.3)" stroke-width="0.5" />
      <path :d="sector(R5[0], R5[1], -15, 15)" :fill="RING5_COLORS[i]" stroke="rgba(255,255,255,0.5)" stroke-width="1" />
    </g>

    <g v-for="(key, i) in MAJOR_KEYS" :key="'staff-' + key">
      <template v-if="noteHeads[i]">
        <circle
          :cx="(R4[0] + 20 + noteHeads[i][1] * 8) * Math.cos(((i * 30 + 15 - 90) * Math.PI) / 180)"
          :cy="(R4[0] + 20 + noteHeads[i][1] * 8) * Math.sin(((i * 30 + 15 - 90) * Math.PI) / 180)"
          r="3.5"
          fill="#222"
        />
      </template>
    </g>

    <g v-for="(key, i) in MAJOR_KEYS" :key="'t1-' + key">
      <text
        v-bind="textPos(275, i)"
        :transform="`rotate(${textAngle(i)}, ${textPos(275, i).x}, ${textPos(275, i).y})`"
        text-anchor="middle"
        dominant-baseline="central"
        class="ring1-text"
      >{{ key }}</text>
    </g>

    <g v-for="(key, i) in MAJOR_KEYS" :key="'t2-' + key">
      <text
        v-bind="textPos(225, i)"
        :transform="`rotate(${textAngle(i)}, ${textPos(225, i).x}, ${textPos(225, i).y})`"
        text-anchor="middle"
        dominant-baseline="central"
        class="ring2-text"
      >{{ MINOR_KEYS[i] }}</text>
    </g>

    <g v-for="(key, i) in MAJOR_KEYS" :key="'t3-' + key">
      <text
        v-bind="textPos(175, i)"
        :transform="`rotate(${textAngle(i)}, ${textPos(175, i).x}, ${textPos(175, i).y})`"
        text-anchor="middle"
        dominant-baseline="central"
        class="ring3-text"
      >{{ DIM_CHORDS[i] }}</text>
    </g>

    <g v-for="(key, i) in MAJOR_KEYS" :key="'t5-' + key">
      <text
        v-bind="textPos(75, i)"
        :transform="`rotate(${textAngle(i)}, ${textPos(75, i).x}, ${textPos(75, i).y})`"
        text-anchor="middle"
        dominant-baseline="central"
        class="ring5-text"
      >{{ ROMANS[i % 7] }}</text>
    </g>

    <circle cx="0" cy="0" :r="RC" fill="#f5f0e8" stroke="rgba(255,255,255,0.8)" stroke-width="1.5" />

    <text x="0" y="-14" text-anchor="middle" dominant-baseline="central" class="center-title">CIRCLE</text>
    <text x="0" y="4" text-anchor="middle" dominant-baseline="central" class="center-title">OF FIFTHS</text>
    <text x="0" y="22" text-anchor="middle" dominant-baseline="central" class="center-subtitle">Harmonious Guide</text>
  </svg>
</template>

<style scoped>
.circle-of-fifths {
  display: block;
  width: 100%;
  max-width: 600px;
  height: auto;
  margin: 0 auto;
}

.ring1-text {
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 22px;
  font-weight: 700;
  fill: #fff;
  letter-spacing: 0.5px;
}

.ring2-text {
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 14px;
  font-weight: 600;
  fill: rgba(255, 255, 255, 0.85);
}

.ring3-text {
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 12px;
  font-weight: 500;
  fill: rgba(255, 255, 255, 0.75);
}

.ring5-text {
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 11px;
  font-weight: 700;
  fill: #555;
}

.center-title {
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 13px;
  font-weight: 700;
  fill: #333;
  letter-spacing: 2px;
}

.center-subtitle {
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 8px;
  font-weight: 400;
  fill: #888;
  letter-spacing: 1px;
}
</style>
