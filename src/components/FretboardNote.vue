<script setup>
defineProps({
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  label: { type: String, default: '' },
  isRoot: { type: Boolean, default: false },
  type: { type: String, default: 'fretted' },
  customColor: { type: String, default: '' },
})
</script>

<template>
  <div
    class="fret-note"
    :class="{
      'fret-note--ghost': type === 'ghost',
      'fret-note--fretted': type === 'fretted' && !customColor,
      'fret-note--open': type === 'open',
      'fret-note--muted': type === 'muted',
      'fret-note--root': isRoot && !customColor && type === 'fretted',
      'fret-note--colored': !!customColor && type === 'fretted',
    }"
    :style="{
      left: x + 'px',
      top: y + 'px',
      background: customColor || undefined,
    }"
  >
    <span class="fret-note__label">{{ label }}</span>
  </div>
</template>

<style scoped>
.fret-note {
  position: absolute;
  width: var(--fret-note-size, 36px);
  height: var(--fret-note-size, 36px);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translate(-50%, -50%);
  z-index: 10;
  pointer-events: none;
}

.fret-note--fretted {
  background: var(--note-other, #3b82f6);
  color: #fff;
  font-size: var(--fret-note-font, 12px);
  font-weight: 700;
}

.fret-note--fretted.fret-note--root {
  background: var(--note-root, #ef4444);
  box-shadow: 0 0 8px rgba(239, 68, 68, 0.5);
}

.fret-note--colored {
  color: #fff;
  font-size: var(--fret-note-font, 12px);
  font-weight: 700;
  box-shadow: 0 0 6px rgba(0, 0, 0, 0.3);
}

.fret-note--open {
  background: transparent;
  border: 2.5px solid var(--note-open, #10b981);
  color: var(--note-open, #10b981);
  font-size: var(--fret-note-open-font, 10px);
  font-weight: 700;
  width: var(--fret-note-open-size, 30px);
  height: var(--fret-note-open-size, 30px);
}

.fret-note--open.fret-note--root {
  border-color: var(--note-open-root, #f59e0b);
  color: var(--note-open-root, #f59e0b);
}

.fret-note--ghost {
  background: transparent;
  border: 2px solid rgba(255, 255, 255, 0.25);
  color: rgba(255, 255, 255, 0.35);
  font-size: var(--fret-note-font, 12px);
  font-weight: 600;
}

.fret-note--ghost.fret-note--root {
  border-color: rgba(239, 68, 68, 0.4);
  color: rgba(239, 68, 68, 0.5);
}

.fret-note--muted {
  background: transparent;
  color: var(--note-muted, #6b7280);
  font-size: var(--fret-note-muted-font, 14px);
  font-weight: 700;
  width: auto;
  height: auto;
}

.fret-note__label {
  line-height: 1;
  user-select: none;
  letter-spacing: 0;
}
</style>
