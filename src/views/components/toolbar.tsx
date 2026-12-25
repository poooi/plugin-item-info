import { Button, ButtonGroup, Icon, InputGroup, Tag } from '@blueprintjs/core'
import React from 'react'
import { useTranslation } from 'react-i18next'
import styled from 'styled-components'

import type {
  EquipmentTypeOption,
  ImproveFilter,
  LockFilter,
  UsageFilter,
} from '../../types'
import { poiSurface, rgba } from '../styles'
import { TypeFilterPopover } from './type-filter-popover'

const ToolbarContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid
    ${(props) =>
      props.theme.variant === 'light'
        ? props.theme.LIGHT_GRAY1
        : rgba(props.theme.GRAY1, 0.35)};
  flex-shrink: 0;
  z-index: 3;
  ${(props) =>
    poiSurface(
      props.theme.variant === 'light'
        ? props.theme.LIGHT_GRAY5
        : props.theme.DARK_GRAY3,
    )}
`

const SearchRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
`

const SearchWrap = styled.div`
  flex: 1 1 220px;
  min-width: 180px;
`

const SummaryTag = styled(Tag)`
  && {
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
    font-size: 12px;
    padding: 4px 10px;
    white-space: nowrap;
  }
`

const FilterRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`

const ButtonLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
`

export interface ToolbarProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  typeOptions: EquipmentTypeOption[]
  typeFilter: boolean[]
  onToggleType: (iconId: number) => void
  onSelectOnlyType: (iconId: number) => void
  onSelectAllTypes: () => void
  onDeselectAllTypes: () => void
  lockFilter: LockFilter
  onToggleLock: (index: 0 | 1) => void
  usageFilter: UsageFilter
  onUsageToggle: (usage: 'equipped' | 'free') => void
  improveFilter: ImproveFilter
  onImproveToggle: () => void
  hasActiveFilters: boolean
  onResetAll: () => void
  summaryTypes: number
  summaryTotal: number
  summaryFree: number
}

export const Toolbar: React.FC<ToolbarProps> = React.memo(
  ({
    searchQuery,
    onSearchChange,
    typeOptions,
    typeFilter,
    onToggleType,
    onSelectOnlyType,
    onSelectAllTypes,
    onDeselectAllTypes,
    lockFilter,
    onToggleLock,
    usageFilter,
    onUsageToggle,
    improveFilter,
    onImproveToggle,
    hasActiveFilters,
    onResetAll,
    summaryTypes,
    summaryTotal,
    summaryFree,
  }) => {
    const { t } = useTranslation('poi-plugin-item-info')

    const isOnlyLocked = lockFilter[0] && !lockFilter[1]
    const isOnlyUnlocked = !lockFilter[0] && lockFilter[1]

    const clearButton = searchQuery ? (
      <Button
        icon="cross"
        variant="minimal"
        aria-label={t('Clear search')}
        onClick={() => onSearchChange('')}
      />
    ) : undefined

    return (
      <ToolbarContainer role="toolbar" aria-label={t('Filter Setting')}>
        <SearchRow>
          <SearchWrap>
            <InputGroup
              leftIcon="search"
              type="text"
              value={searchQuery}
              placeholder={t('Search equipment')}
              rightElement={clearButton}
              aria-label={t('Search equipment')}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </SearchWrap>
          <SummaryTag minimal round data-summary-pill="">
            {t('Equipment types count', {
              types: summaryTypes,
              total: summaryTotal,
              free: summaryFree,
            })}
          </SummaryTag>
        </SearchRow>

        <FilterRow>
          <TypeFilterPopover
            options={typeOptions}
            typeFilter={typeFilter}
            onToggle={onToggleType}
            onSelectOnly={onSelectOnlyType}
            onSelectAll={onSelectAllTypes}
            onDeselectAll={onDeselectAllTypes}
          />

          <ButtonGroup>
            <Button
              active={isOnlyLocked}
              intent={isOnlyLocked ? 'primary' : undefined}
              aria-pressed={isOnlyLocked}
              onClick={() => onToggleLock(0)}
            >
              <ButtonLabel>
                <Icon icon="lock" size={13} aria-hidden="true" />
                <span>{t('Locked')}</span>
              </ButtonLabel>
            </Button>
            <Button
              active={isOnlyUnlocked}
              intent={isOnlyUnlocked ? 'primary' : undefined}
              aria-pressed={isOnlyUnlocked}
              onClick={() => onToggleLock(1)}
            >
              <ButtonLabel>
                <Icon icon="unlock" size={13} aria-hidden="true" />
                <span>{t('Unlocked')}</span>
              </ButtonLabel>
            </Button>
          </ButtonGroup>

          <ButtonGroup>
            <Button
              active={usageFilter === 'equipped'}
              intent={usageFilter === 'equipped' ? 'primary' : undefined}
              aria-pressed={usageFilter === 'equipped'}
              onClick={() => onUsageToggle('equipped')}
            >
              {t('Equipped')}
            </Button>
            <Button
              active={usageFilter === 'free'}
              intent={usageFilter === 'free' ? 'primary' : undefined}
              aria-pressed={usageFilter === 'free'}
              onClick={() => onUsageToggle('free')}
            >
              {t('Free')}
            </Button>
          </ButtonGroup>

          <Button
            active={improveFilter === 'improved'}
            intent={improveFilter === 'improved' ? 'primary' : undefined}
            aria-pressed={improveFilter === 'improved'}
            onClick={onImproveToggle}
          >
            ★+ {t('Improved')}
          </Button>

          {hasActiveFilters && (
            <Button variant="minimal" icon="reset" onClick={onResetAll}>
              {t('Reset filters')}
            </Button>
          )}
        </FilterRow>
      </ToolbarContainer>
    )
  },
)
