import { Button, Switch, Tag } from '@blueprintjs/core'
import React, { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import styled, { css } from 'styled-components'
import { SlotitemIcon } from 'views/components/etc/icon'
import { Popover } from 'views/components/etc/overlay'

import { hideCheckboxHintSelector } from '../../selectors'
import type { EquipmentTypeOption } from '../../types'
import { controlSurface, rgba, scrollbarStyle } from '../styles'

const Panel = styled.div`
  width: min(680px, 92vw);
  max-height: 75vh;
  display: flex;
  flex-direction: column;
  padding: 12px 14px 14px;
  gap: 10px;
  font-size: 14px;
  background: ${(props) =>
    props.theme.variant === 'light'
      ? props.theme.LIGHT_GRAY5
      : props.theme.DARK_GRAY3};
  color: ${(props) =>
    props.theme.variant === 'light'
      ? props.theme.DARK_GRAY1
      : props.theme.LIGHT_GRAY5};
`

const HeaderRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`

const Title = styled.span`
  font-weight: 600;
  font-size: 14px;
  margin-inline-end: auto;
`

const SubRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: ${(props) =>
    props.theme.variant === 'light'
      ? props.theme.GRAY1
      : props.theme.GRAY4};
`

const CompactSwitch = styled(Switch)`
  && {
    margin: 0;
    font-size: 12px;
  }
`

const TypeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
  gap: 6px;
  overflow-y: auto;
  padding-inline-end: 2px;
  ${scrollbarStyle}
`

const TypeCard = styled.label<{ $checked: boolean; $empty: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 10px;
  min-height: 36px;
  border: 1px solid;
  border-radius: 4px;
  cursor: pointer;
  user-select: none;
  opacity: ${(props) => (props.$empty && !props.$checked ? 0.55 : props.$empty ? 0.78 : 1)};
  transition: background-color 0.12s ease, border-color 0.12s ease, opacity 0.12s ease;

  ${(props) => {
    const light = props.theme.variant === 'light'
    if (props.$checked) {
      return css`
        background-color: ${rgba(props.theme.BLUE3, light ? 0.14 : 0.34)};
        border-color: ${props.theme.BLUE3};
        color: ${light ? props.theme.DARK_GRAY1 : '#ffffff'};
      `
    }
    return css`
      ${controlSurface('rest', light ? props.theme.LIGHT_GRAY4 : props.theme.DARK_GRAY2)}
      border-color: ${light ? props.theme.LIGHT_GRAY1 : props.theme.GRAY1};
      color: ${light ? props.theme.GRAY1 : props.theme.GRAY4};
    `
  }}

  &:hover {
    border-color: ${(props) => props.theme.BLUE5};
  }

  &:focus-within {
    outline: rgba(19, 124, 189, 0.7) auto 2px;
    outline-offset: 1px;
  }

  input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
  }
`

const IconWrap = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  flex-shrink: 0;

  img {
    width: 22px;
    height: 22px;
    object-fit: contain;
  }
`

const CardLabel = styled.span`
  flex: 1;
  min-width: 0;
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

const CardCount = styled.span`
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  opacity: 0.78;
  flex-shrink: 0;
`

const TriggerContent = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
`

const CountPill = styled(Tag)`
  && {
    min-width: 52px;
    justify-content: center;
    text-align: center;
    font-variant-numeric: tabular-nums;
    font-size: 12px;
    padding: 0 6px;
  }
`

export interface TypeFilterPopoverProps {
  options: EquipmentTypeOption[]
  typeFilter: boolean[]
  onToggle: (iconId: number) => void
  onSelectOnly: (iconId: number) => void
  onSelectAll: () => void
  onDeselectAll: () => void
}

interface TypeFilterPanelProps extends TypeFilterPopoverProps {
  showEmpty: boolean
  onShowEmptyChange: (value: boolean) => void
}

const TypeFilterPanel: React.FC<TypeFilterPanelProps> = React.memo(
  ({
    options,
    typeFilter,
    showEmpty,
    onShowEmptyChange,
    onToggle,
    onSelectOnly,
    onSelectAll,
    onDeselectAll,
  }) => {
    const { t } = useTranslation(['poi-plugin-item-info', 'resources'])
    const { t: tRes } = useTranslation('resources')
    const hideCheckboxHint = useSelector(hideCheckboxHintSelector)

    const displayOptions = useMemo(() => {
      const visible = showEmpty
        ? options
        : options.filter(
            (opt) => opt.ownedItems > 0 || !typeFilter[opt.iconId],
          )
      return visible.length > 0 ? visible : options
    }, [options, showEmpty, typeFilter])

    return (
      <Panel data-type-filter-panel="">
        <HeaderRow>
          <Title>{t('Filter Setting')}</Title>
          <Button onClick={onSelectAll}>{t('Select All')}</Button>
          <Button onClick={onDeselectAll}>{t('Deselect All')}</Button>
        </HeaderRow>
        <SubRow>
          {!hideCheckboxHint && (
            <span>{t('Right click a checkbox to select it only')}</span>
          )}
          <CompactSwitch
            checked={showEmpty}
            label={t('Show empty types')}
            onChange={(e) => onShowEmptyChange(e.currentTarget.checked)}
          />
        </SubRow>
        <TypeGrid>
          {displayOptions.map((opt) => {
            const checked = Boolean(typeFilter[opt.iconId])
            const label = opt.label.startsWith('#') ? opt.label : tRes(opt.label)
            const title =
              opt.typeNames.length > 0
                ? opt.typeNames.map((n) => tRes(n)).join(' / ')
                : label
            return (
              <TypeCard
                key={opt.iconId}
                $checked={checked}
                $empty={opt.ownedItems === 0}
                title={title}
                data-type-icon-id={opt.iconId}
                onContextMenu={(e) => {
                  e.preventDefault()
                  onSelectOnly(opt.iconId)
                }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggle(opt.iconId)}
                />
                <IconWrap>
                  <SlotitemIcon slotitemId={opt.iconId} />
                </IconWrap>
                <CardLabel>{label}</CardLabel>
                <CardCount>{opt.ownedItems}</CardCount>
              </TypeCard>
            )
          })}
        </TypeGrid>
      </Panel>
    )
  },
)

export const TypeFilterPopover: React.FC<TypeFilterPopoverProps> = React.memo(
  ({
    options,
    typeFilter,
    onToggle,
    onSelectOnly,
    onSelectAll,
    onDeselectAll,
  }) => {
    const { t } = useTranslation('poi-plugin-item-info')
    // Keep showEmpty on the persistent trigger wrapper so closing the popover
    // (which unmounts TypeFilterPanel after transition) preserves user choice.
    const [showEmpty, setShowEmpty] = useState(false)

    const selectedCount = useMemo(
      () => options.filter((opt) => Boolean(typeFilter[opt.iconId])).length,
      [options, typeFilter],
    )
    const totalCount = options.length
    const isModified = totalCount > 0 && selectedCount !== totalCount

    const content = (
      <TypeFilterPanel
        options={options}
        typeFilter={typeFilter}
        showEmpty={showEmpty}
        onShowEmptyChange={setShowEmpty}
        onToggle={onToggle}
        onSelectOnly={onSelectOnly}
        onSelectAll={onSelectAll}
        onDeselectAll={onDeselectAll}
      />
    )

    return (
      <Popover content={content} hasBackdrop placement="bottom-start">
        <Button
          icon="filter"
          intent={isModified ? 'primary' : undefined}
          aria-label={
            isModified ? `${t('Types')} · ${t('Modified')}` : t('Types')
          }
          data-dirty={isModified ? 'true' : undefined}
        >
          <TriggerContent>
            <span>{t('Types')}</span>
            <CountPill round minimal aria-hidden="true">
              {selectedCount}/{totalCount}
            </CountPill>
          </TriggerContent>
        </Button>
      </Popover>
    )
  },
)
