import { Icon } from '@blueprintjs/core'
import type { TFunction } from 'i18next'
import React from 'react'
import styled from 'styled-components'

import type { AirbaseSummary, ShipSummary } from '../../selectors'
import { rgba } from '../styles'

const ChipBase = styled.span<{ $variant: 'ship' | 'airbase' | 'free' }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 13px;
  line-height: 1.45;
  white-space: nowrap;
  max-width: 100%;

  ${(props) => {
    const light = props.theme.variant === 'light'
    if (props.$variant === 'airbase') {
      return `
        background-color: ${rgba(props.theme.ORANGE3, light ? 0.14 : 0.2)};
        border: 1px solid ${rgba(props.theme.ORANGE3, light ? 0.38 : 0.48)};
        color: ${light ? '#8f4f06' : '#ffd29d'};
      `
    }
    if (props.$variant === 'free') {
      return `
        background-color: ${rgba(props.theme.GREEN3, light ? 0.1 : 0.13)};
        border: 1px dashed ${rgba(props.theme.GREEN3, light ? 0.55 : 0.5)};
        color: ${light ? '#0c6b42' : '#7ae8b9'};
      `
    }
    return `
      background-color: ${light ? props.theme.LIGHT_GRAY4 : rgba(props.theme.GRAY1, 0.22)};
      border: 1px solid ${light ? props.theme.LIGHT_GRAY1 : rgba(props.theme.GRAY2, 0.38)};
      color: ${light ? props.theme.DARK_GRAY1 : props.theme.LIGHT_GRAY5};
    `
  }}
`

const LevelText = styled.span`
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  opacity: 0.72;
`

const CountText = styled.span`
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  opacity: 0.88;
`

const NameText = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
`

const AreaTag = styled.span`
  font-size: 12px;
  opacity: 0.82;
`

export interface OwnerChipProps {
  shipId: number
  count: number
  ship?: ShipSummary
  airbase?: AirbaseSummary
  language: string
  tRes: TFunction
  tPlugin: TFunction
}

// Pure presentational chip: Redux & i18n subscriptions are lifted to
// EquipmentTable so virtualized lists avoid hundreds of redundant subscribers.
export const OwnerChip: React.FC<OwnerChipProps> = React.memo(
  ({ shipId, count, ship, airbase, tRes, tPlugin }) => {
    if (shipId < 0) {
      const label = airbase?.name ? tRes(airbase.name) : tPlugin('Air base')
      const areaPrefix = airbase?.area ? tRes(airbase.area) : undefined
      return (
        <ChipBase $variant="airbase" data-owner-type="airbase">
          <Icon icon="airplane" size={12} aria-hidden="true" />
          {areaPrefix && <AreaTag>[{areaPrefix}]</AreaTag>}
          <NameText>{label}</NameText>
          {count > 1 && <CountText>×{count}</CountText>}
        </ChipBase>
      )
    }

    const level = ship?.level ?? 0
    const name = ship?.name ? tRes(ship.name) : tPlugin('Unknown')
    return (
      <ChipBase $variant="ship" data-owner-type="ship">
        {level > 0 && <LevelText>Lv.{level}</LevelText>}
        <NameText>{name}</NameText>
        {count > 1 && <CountText>×{count}</CountText>}
      </ChipBase>
    )
  },
)

export const FreeChip: React.FC<{ count: number; label: string }> = React.memo(
  ({ count, label }) => {
    if (count <= 0) return null
    return (
      <ChipBase $variant="free" data-owner-type="free">
        <NameText>{label}</NameText>
        <CountText>×{count}</CountText>
      </ChipBase>
    )
  },
)
