import React from 'react'

// Deterministic inline SVG-like equipment icons covering all real KanColle
// icon IDs (1–56) so Storybook previews render cleanly without host assets.
const ICON_COLORS: Record<number, { bg: string; fg: string; glyph: string }> = {
  1: { bg: '#b83b3b', fg: '#ffe3e3', glyph: '砲' },
  2: { bg: '#a63333', fg: '#ffd6d6', glyph: '中' },
  3: { bg: '#8a2525', fg: '#ffc9c9', glyph: '大' },
  4: { bg: '#c98a1c', fg: '#fff3d6', glyph: '副' },
  5: { bg: '#2c6fb8', fg: '#dceeff', glyph: '雷' },
  6: { bg: '#2a8f5c', fg: '#d9ffea', glyph: '戦' },
  7: { bg: '#b84b4b', fg: '#ffe2e2', glyph: '爆' },
  8: { bg: '#2c7aa8', fg: '#daf2ff', glyph: '攻' },
  9: { bg: '#c99f1c', fg: '#fff8d4', glyph: '偵' },
  10: { bg: '#2b8a84', fg: '#d7fffa', glyph: '水' },
  11: { bg: '#c46c1f', fg: '#ffead4', glyph: '電' },
  12: { bg: '#a84b2a', fg: '#ffe4d9', glyph: '徹' },
  13: { bg: '#c45b20', fg: '#ffe8d6', glyph: '三' },
  14: { bg: '#5a6f82', fg: '#e3edf5', glyph: '修' },
  15: { bg: '#3e7f48', fg: '#dfffe4', glyph: '機' },
  16: { bg: '#4e8a4e', fg: '#e3ffe3', glyph: '高' },
  17: { bg: '#3e62a8', fg: '#dce7ff', glyph: '爆' },
  18: { bg: '#3d7c8f', fg: '#dbf5ff', glyph: '探' },
  19: { bg: '#a87d2e', fg: '#fff3d4', glyph: '缶' },
  20: { bg: '#687f3a', fg: '#eeffd4', glyph: '艇' },
  21: { bg: '#5f6880', fg: '#e4e9f5', glyph: 'Aut' },
  22: { bg: '#4a7070', fg: '#d9f5f5', glyph: '哨' },
  23: { bg: '#6d5e82', fg: '#ede3ff', glyph: '板' },
  24: { bg: '#3c8591', fg: '#d9faff', glyph: '探' },
  25: { bg: '#8c6e46', fg: '#ffeed9', glyph: '缶' },
  26: { bg: '#6a5b7a', fg: '#eee3fa', glyph: '指' },
  27: { bg: '#5a6f5a', fg: '#e3f5e3', glyph: '防' },
  28: { bg: '#70655a', fg: '#f2ece4', glyph: '員' },
  29: { bg: '#8a6d30', fg: '#fff4d4', glyph: '照' },
  30: { bg: '#4e6f91', fg: '#dfeeff', glyph: '鉄' },
  31: { bg: '#4a6b5e', fg: '#dcf7eb', glyph: '令' },
  32: { bg: '#7d5b42', fg: '#ffebdb', glyph: '艦' },
  33: { bg: '#3b8c7d', fg: '#d9fff7', glyph: '艇' },
  34: { bg: '#8f7d3a', fg: '#fff8d4', glyph: '給' },
  35: { bg: '#6b5575', fg: '#f3e1fa', glyph: '空' },
  36: { bg: '#5b8244', fg: '#e9ffd9', glyph: '戦' },
  37: { bg: '#3f7852', fg: '#dbffe7', glyph: '陸' },
  38: { bg: '#5a8f34', fg: '#e6ffd1', glyph: '陸' },
  39: { bg: '#91632c', fg: '#fff0d6', glyph: '噴' },
  40: { bg: '#3b7391', fg: '#daf2ff', glyph: '噴' },
  41: { bg: '#2f6d8a', fg: '#d6f2ff', glyph: '輸' },
  42: { bg: '#3466a3', fg: '#dae9ff', glyph: '電' },
  43: { bg: '#2d7a64', fg: '#d6fff2', glyph: '水' },
  44: { bg: '#4e7d43', fg: '#e1fadc', glyph: '局' },
  45: { bg: '#2a8568', fg: '#d6fff1', glyph: '夜' },
  46: { bg: '#2a6f8f', fg: '#d6f1ff', glyph: '夜' },
  47: { bg: '#4f7a3d', fg: '#e2ffd6', glyph: '陸' },
  48: { bg: '#46704e', fg: '#d9fae0', glyph: '局' },
  49: { bg: '#6b853f', fg: '#efffd6', glyph: '重' },
  50: { bg: '#3a7a82', fg: '#d6faff', glyph: '水' },
  51: { bg: '#355f8f', fg: '#d9eaff', glyph: '夜' },
  52: { bg: '#8a522a', fg: '#ffe5d1', glyph: '陸' },
  54: { bg: '#70604a', fg: '#f7ece0', glyph: '煙' },
  55: { bg: '#687082', fg: '#e6eaf2', glyph: '球' },
  56: { bg: '#327d58', fg: '#d6ffea', glyph: 'ヘ' },
}

export const SlotitemIcon = ({
  slotitemId = 0,
  className,
  alt,
}: {
  slotitemId?: number
  className?: string
  alt?: string
}) => {
  const palette = ICON_COLORS[slotitemId] ?? {
    bg: '#4b5b6b',
    fg: '#e8edf2',
    glyph: slotitemId > 0 ? String(slotitemId) : '?',
  }
  return (
    <span
      role={alt ? 'img' : undefined}
      aria-label={alt}
      aria-hidden={alt ? undefined : true}
      className={className}
      data-slotitem={slotitemId}
      style={{
        alignItems: 'center',
        background: palette.bg,
        borderRadius: 4,
        color: palette.fg,
        display: 'inline-flex',
        fontSize: palette.glyph.length > 1 ? 9 : 12,
        fontWeight: 700,
        height: 24,
        justifyContent: 'center',
        lineHeight: 1,
        userSelect: 'none',
        width: 24,
      }}
    >
      {palette.glyph}
    </span>
  )
}
