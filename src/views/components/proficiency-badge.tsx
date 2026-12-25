import React from 'react'
import { useTranslation } from 'react-i18next'
import styled from 'styled-components'

const BadgeWrapper = styled.span<{ $alv: number }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: ${(props) => {
    if (props.$alv === 0) {
      return props.theme.variant === 'light'
        ? props.theme.GRAY2
        : props.theme.GRAY1
    }
    if (props.$alv <= 3) return '#4ca3e0'
    return '#eab308'
  }};
`

export interface ProficiencyBadgeProps {
  alv: number
}

export const ProficiencyBadge: React.FC<ProficiencyBadgeProps> = ({ alv }) => {
  const { t } = useTranslation('poi-plugin-item-info')
  if (alv < 0 || alv > 7) return null

  const label = t('Proficiency', { level: alv })

  if (alv === 0) {
    return (
      <BadgeWrapper
        $alv={0}
        role="img"
        aria-label={label}
        title={label}
        data-alv={0}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <circle
            cx="7"
            cy="7"
            r="3.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="1.8 1.4"
          />
        </svg>
      </BadgeWrapper>
    )
  }

  if (alv <= 3) {
    const positions =
      alv === 1 ? [7] : alv === 2 ? [5, 9] : [3.5, 7, 10.5]
    return (
      <BadgeWrapper
        $alv={alv}
        role="img"
        aria-label={label}
        title={label}
        data-alv={alv}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          {positions.map((x) => (
            <line
              key={x}
              x1={x}
              y1="2.5"
              x2={x}
              y2="11.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ))}
        </svg>
      </BadgeWrapper>
    )
  }

  if (alv <= 6) {
    const count = alv - 3
    const startX = count === 1 ? 6 : count === 2 ? 4 : 2.5
    const step = 3.5
    return (
      <BadgeWrapper
        $alv={alv}
        role="img"
        aria-label={label}
        title={label}
        data-alv={alv}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          {Array.from({ length: count }, (_, idx) => {
            const x = startX + idx * step
            return (
              <line
                key={idx}
                x1={x}
                y1="2.5"
                x2={x + 2.5}
                y2="11.5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            )
          })}
        </svg>
      </BadgeWrapper>
    )
  }

  return (
    <BadgeWrapper
      $alv={7}
      role="img"
      aria-label={label}
      title={label}
      data-alv={7}
    >
      <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden="true">
        <path
          d="M2.5 2.5L6.5 7L2.5 11.5M8.5 2.5L12.5 7L8.5 11.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </BadgeWrapper>
  )
}
