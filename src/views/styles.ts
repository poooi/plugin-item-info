import { css } from 'styled-components'

// Zero-dependency rgba() helper replacing polished (whose bundle was ~126 kB
// raw just for rgba()). Accepts strict opaque #rgb / #rrggbb / rgb() inputs and
// replaces their alpha channel directly for Chromium/Electron/jsdom
// compatibility. For other syntaxes (e.g. oklch(), var()), falls back to CSS
// color-mix(), which scales any existing alpha channel.
export const rgba = (color: string, alpha: number): string => {
  const a = Math.min(1, Math.max(0, alpha))
  const trimmed = color.trim()

  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    const r = parseInt(trimmed[1]! + trimmed[1]!, 16)
    const g = parseInt(trimmed[2]! + trimmed[2]!, 16)
    const b = parseInt(trimmed[3]! + trimmed[3]!, 16)
    return `rgba(${r}, ${g}, ${b}, ${a})`
  }
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) {
    const r = parseInt(trimmed.slice(1, 3), 16)
    const g = parseInt(trimmed.slice(3, 5), 16)
    const b = parseInt(trimmed.slice(5, 7), 16)
    return `rgba(${r}, ${g}, ${b}, ${a})`
  }

  const rgbMatch = trimmed.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*[\d.]+)?\s*\)$/i,
  )
  if (rgbMatch) {
    return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${a})`
  }

  const pct = Math.round(a * 10000) / 100
  return `color-mix(in srgb, ${trimmed} ${pct}%, transparent)`
}

// Follows poi's vibrant surface variables (`--poi-background-color` and
// `--bp-surface-background-color-default-*`) with flat theme fallbacks so
// both standard and translucent/vibrant poi windows render cleanly.

export const poiSurface = (fallback: string) => css`
  background-color: var(--poi-background-color, ${fallback});
  backdrop-filter: blur(12px);
`

export const controlSurface = (
  state: 'rest' | 'hover' | 'active',
  fallback: string,
) => css`
  background-color: var(
    --bp-surface-background-color-default-${state},
    ${fallback}
  );
`

export const scrollbarStyle = css`
  &::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: ${(props) =>
      props.theme.variant === 'light'
        ? props.theme.GRAY4
        : props.theme.GRAY1};
    border-radius: 5px;
    border: 2px solid transparent;
    background-clip: content-box;

    &:hover {
      background: ${(props) =>
        props.theme.variant === 'light'
          ? props.theme.GRAY2
          : props.theme.GRAY3};
      background-clip: content-box;
    }
  }

  scrollbar-width: thin;
  scrollbar-color: ${(props) =>
      props.theme.variant === 'light'
        ? props.theme.GRAY4
        : props.theme.GRAY1}
    transparent;
`
