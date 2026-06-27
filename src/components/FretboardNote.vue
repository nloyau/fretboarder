<script setup>
defineProps({
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  label: { type: String, default: '' },
  isRoot: { type: Boolean, default: false },
  type: { type: String, default: 'fretted' },
})
</script>

<template>
  <div
    class="fret-note"
    :class="{
      'fret-note--fretted': type === 'fretted',
      'fret-note--open': type === 'open',
      'fret-note--muted': type === 'muted',
      'fret-note--root': isRoot,
    }"
    :style="{ left: x + 'px', top: y + 'px' }"
  >
    <span class="fret-note__label">{{ label }}</span>
  </div>
</template>

<style scoped>
.fret-note {
  position: absolute;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translate(-50%, -50%);
  z-index: 10;
  pointer-events: none;
}

.fret-note--fretted {
  background: #3b82f6;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
}

.fret-note--fretted.fret-note--root {
  background: #ef4444;
  box-shadow: 0 0 6px rgba(239, 68, 68, 0.6);
}

.fret-note--open {
  background: transparent;
  border: 2px solid #10b981;
  color: #10b981;
  font-size: 9px;
  font-weight: 700;
  width: 22px;
  height: 22px;
}

.fret-note--open.fret-note--root {
  border-color: #f59e0b;
  color: #f59e0b;
}

.fret-note--muted {
  background: transparent;
  color: #6b7280;
  font-size: 12px;
  font-weight: 700;
  width: auto;
  height: auto;
}

.fret-note__label {
  line-height: 1;
  user-select: none;
}
</style>
