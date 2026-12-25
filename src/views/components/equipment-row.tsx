import type { TFunction } from 'i18next'
import React, { useMemo } from 'react'
import styled from 'styled-components'
import { SlotitemIcon } from 'views/components/etc/icon'
import { Tooltip } from 'views/components/etc/overlay'

import type { AirbaseSummary, ShipSummary } from '../../selectors'
import type { EquipmentRow } from '../../types'
import {
  compareLevelKeysDesc,
  formatItemStats,
  getLevelsFromKey,
} from '../../utils'
import { rgba } from '../styles'
import { FreeChip, OwnerChip } from './owner-chip'
import { ProficiencyBadge } from './proficiency-badge'

const NameCellInner = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  width: 100%;
`

const IconBox = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 4px;

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.BLUE5};
    outline-offset: 1px;
  }

  img {
    width: 28px;
    height: 28px;
    object-fit: contain;
  }
`

const NameTextBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
`

const EquipName = styled.span`
  font-size: 14px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.35;
`

const StatPreview = styled.span`
  font-size: 12px;
  color: ${(props) =>
    props.theme.variant === 'light'
      ? props.theme.GRAY1
      : props.theme.GRAY4};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.35;
`

const TooltipContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-width: 280px;
`

const TooltipTitle = styled.div`
  font-weight: 600;
  font-size: 14px;
`

const TooltipSub = styled.div`
  font-size: 12px;
  opacity: 0.78;
`

const StatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 3px 14px;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  margin-top: 2px;
`

const StatItem = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 8px;
`

const StatValue = styled.span<{ $negative: boolean }>`
  font-weight: 600;
  color: ${(props) =>
    props.$negative ? props.theme.RED4 : props.theme.GREEN4};
`

const NumberValue = styled.span<{ $emphasis?: 'free' | 'muted' | 'total' }>`
  font-variant-numeric: tabular-nums;
  font-size: 14px;
  font-weight: ${(props) => (props.$emphasis === 'total' ? 600 : 500)};
  color: ${(props) => {
    if (props.$emphasis === 'free') {
      return props.theme.variant === 'light' ? '#0c6b42' : '#5ce1a8'
    }
    if (props.$emphasis === 'muted') {
      return props.theme.variant === 'light'
        ? props.theme.GRAY3
        : props.theme.GRAY1
    }
    return 'inherit'
  }};
`

const BucketList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
`

const BucketRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 8px;
  min-width: 0;
`

const BucketBadge = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  gap: 5px;
  padding: 2px 7px;
  border-radius: 4px;
  flex-shrink: 0;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  background-color: ${(props) =>
    props.theme.variant === 'light'
      ? rgba(props.theme.GRAY2, 0.14)
      : rgba(props.theme.GRAY1, 0.18)};
  border: 1px solid
    ${(props) =>
      props.theme.variant === 'light'
        ? rgba(props.theme.GRAY2, 0.25)
        : rgba(props.theme.GRAY2, 0.28)};
`

const LevelTag = styled.span<{ $max: boolean }>`
  color: ${(props) => {
    if (props.$max) {
      return props.theme.variant === 'light' ? '#0a6f6b' : '#45e0d9'
    }
    return props.theme.variant === 'light' ? '#0e6662' : '#45b8b3'
  }};
  font-weight: ${(props) => (props.$max ? 700 : 600)};
  font-size: 13px;
`

const BucketCount = styled.span`
  font-size: 13px;
  font-weight: 500;
  opacity: 0.88;
`

const ChipList = styled.div`
  display: contents;
`

export const EquipmentNameCell: React.FC<{
  row: EquipmentRow
  typeName?: string
  language: string
  tRes: TFunction
  tPlugin: TFunction
}> = React.memo(({ row, typeName, language, tRes, tPlugin }) => {
  const localizedName = tRes(row.api_name, { keySeparator: 'chiba' })
  const localizedType = typeName ? tRes(typeName) : undefined
  const stats = useMemo(
    () => formatItemStats(row, tPlugin),
    // language ensures translated stat labels refresh cleanly on locale switch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [row, tPlugin, language],
  )
  const previewText = stats
    .slice(0, 3)
    .map((stat) => `${stat.label} ${stat.value}`)
    .join(' · ')

  const tooltipBody = (
    <TooltipContent data-equip-tooltip={row.api_id}>
      <TooltipTitle>{localizedName}</TooltipTitle>
      {localizedName !== row.api_name && (
        <TooltipSub>{row.api_name}</TooltipSub>
      )}
      {localizedType && <TooltipSub>{localizedType}</TooltipSub>}
      {stats.length > 0 && (
        <StatGrid>
          {stats.map((stat) => (
            <StatItem key={stat.key}>
              <span>{stat.label}</span>
              <StatValue $negative={stat.rawValue < 0}>{stat.value}</StatValue>
            </StatItem>
          ))}
        </StatGrid>
      )}
    </TooltipContent>
  )

  return (
    <NameCellInner>
      <Tooltip content={tooltipBody} placement="top">
        <IconBox tabIndex={0} aria-label={localizedName}>
          <SlotitemIcon slotitemId={row.iconId} alt={localizedName} />
        </IconBox>
      </Tooltip>
      <NameTextBlock>
        <EquipName title={localizedName}>{localizedName}</EquipName>
        {previewText && <StatPreview>{previewText}</StatPreview>}
      </NameTextBlock>
    </NameCellInner>
  )
})

export const EquipmentTotalCell: React.FC<{ total: number }> = React.memo(
  ({ total }) => <NumberValue $emphasis="total">{total}</NumberValue>,
)

export const EquipmentFreeCell: React.FC<{ free: number }> = React.memo(
  ({ free }) => (
    <NumberValue $emphasis={free > 0 ? 'free' : 'muted'}>{free}</NumberValue>
  ),
)

export const EquipmentStateCell: React.FC<{
  row: EquipmentRow
  shipSummaryMap: Record<number, ShipSummary>
  airbaseList: ReadonlyArray<AirbaseSummary | undefined>
  language: string
  tRes: TFunction
  tPlugin: TFunction
}> = React.memo(
  ({ row, shipSummaryMap, airbaseList, language, tRes, tPlugin }) => {
    const sortedKeys = useMemo(
      () => Object.keys(row.lvCount).map(Number).sort(compareLevelKeysDesc),
      [row.lvCount],
    )
    const freeLabel = tPlugin('Free')

    return (
      <BucketList>
        {sortedKeys.map((key) => {
          const { alv, level } = getLevelsFromKey(key)
          const count = row.lvCount[key] ?? 0
          const owners = row.lvShip[key] ?? {}
          const freeInBucket = row.lvFree[key] ?? 0
          const ownerIds = Object.keys(owners)
            .map(Number)
            .sort((a, b) => {
              if (a > 0 && b > 0) return a - b
              if (a > 0) return -1
              if (b > 0) return 1
              return b - a
            })

          return (
            <BucketRow key={key} data-level-bucket={`${alv}-${level}`}>
              <BucketBadge>
                {row.hasAlv && <ProficiencyBadge alv={alv} />}
                {row.hasLevel && (
                  <LevelTag $max={level === 10}>
                    {level === 10 ? '★max' : `★${level}`}
                  </LevelTag>
                )}
                <BucketCount>×{count}</BucketCount>
              </BucketBadge>
              <ChipList>
                {ownerIds.map((ownerId) => (
                  <OwnerChip
                    key={ownerId}
                    shipId={ownerId}
                    count={owners[ownerId]}
                    ship={ownerId > 0 ? shipSummaryMap[ownerId] : undefined}
                    airbase={ownerId < 0 ? airbaseList[-ownerId - 1] : undefined}
                    language={language}
                    tRes={tRes}
                    tPlugin={tPlugin}
                  />
                ))}
                <FreeChip count={freeInBucket} label={freeLabel} />
              </ChipList>
            </BucketRow>
          )
        })}
      </BucketList>
    )
  },
)
