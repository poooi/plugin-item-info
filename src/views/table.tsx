import { Button, NonIdealState } from '@blueprintjs/core'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { TFunction } from 'i18next'
import React, { useCallback, useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import styled from 'styled-components'

import {
  airbaseSummaryListSelector,
  shipSummaryMapSelector,
  type AirbaseSummary,
  type ShipSummary,
} from '../selectors'
import type { EquipmentRow, SortDirection, SortKey } from '../types'
import {
  EquipmentFreeCell,
  EquipmentNameCell,
  EquipmentStateCell,
  EquipmentTotalCell,
} from './components/equipment-row'
import { poiSurface, rgba, scrollbarStyle } from './styles'

const ScrollContainer = styled.div`
  flex: 1;
  min-height: 0;
  overflow: auto;
  position: relative;
  container-type: inline-size;
  ${scrollbarStyle}
`

const TableInner = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 100%;
`

const HeaderRow = styled.div`
  position: sticky;
  top: 0;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(190px, 28%) 64px 64px minmax(0, 1fr);
  align-items: center;
  height: 38px;
  border-bottom: 1px solid
    ${(props) =>
      props.theme.variant === 'light'
        ? props.theme.LIGHT_GRAY1
        : rgba(props.theme.GRAY1, 0.45)};
  ${(props) =>
    poiSurface(
      props.theme.variant === 'light'
        ? props.theme.LIGHT_GRAY5
        : props.theme.DARK_GRAY3,
    )}
  color: ${(props) =>
    props.theme.variant === 'light'
      ? props.theme.DARK_GRAY1
      : props.theme.LIGHT_GRAY5};

  @container (max-width: 560px) {
    grid-template-columns: minmax(140px, 34%) 48px 48px minmax(0, 1fr);
  }
`

const HeaderCell = styled.div<{
  $align: 'left' | 'center'
  $sortable: boolean
  $sortTint?: 'asc' | 'desc'
}>`
  display: flex;
  align-items: center;
  justify-content: ${(props) =>
    props.$align === 'center' ? 'center' : 'flex-start'};
  height: 100%;
  padding: 0 12px;
  font-size: 13px;
  font-weight: 600;
  user-select: none;
  white-space: nowrap;
  position: relative;
  cursor: ${(props) => (props.$sortable ? 'pointer' : 'default')};
  background-image: ${(props) =>
    props.$sortTint === 'asc'
      ? `linear-gradient(to bottom, ${rgba(
          props.theme.GREEN3,
          0.95,
        )} 0, ${rgba(props.theme.GREEN3, 0.95)} 2px, ${rgba(
          props.theme.GREEN3,
          0.26,
        )} 2px, transparent 72%)`
      : props.$sortTint === 'desc'
        ? `linear-gradient(to top, ${rgba(
            props.theme.BLUE5,
            0.95,
          )} 0, ${rgba(props.theme.BLUE5, 0.95)} 2px, ${rgba(
            props.theme.BLUE5,
            0.26,
          )} 2px, transparent 72%)`
        : 'none'};

  @container (max-width: 560px) {
    padding: 0 8px;
  }

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.BLUE5};
    outline-offset: -2px;
  }
`

const SortArrow = styled.span`
  margin-inline-start: 4px;
  font-size: 11px;
  opacity: 0.85;
`

const VirtualBody = styled.div`
  position: relative;
  width: 100%;
`

const DataRow = styled.div<{ $isEven: boolean }>`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  display: grid;
  grid-template-columns: minmax(190px, 28%) 64px 64px minmax(0, 1fr);
  align-items: center;
  padding: 10px 0;
  box-sizing: border-box;
  border-bottom: 1px solid
    ${(props) =>
      props.theme.variant === 'light'
        ? rgba(props.theme.LIGHT_GRAY1, 0.8)
        : rgba(props.theme.DARK_GRAY5, 0.9)};
  background-color: ${(props) =>
    props.$isEven ? rgba(props.theme.BLUE5, 0.05) : 'transparent'};

  @container (max-width: 560px) {
    grid-template-columns: minmax(140px, 34%) 48px 48px minmax(0, 1fr);
  }

  &:hover {
    background-color: ${(props) =>
      props.theme.variant === 'light'
        ? rgba(props.theme.BLUE5, 0.09)
        : rgba(props.theme.BLUE5, 0.12)};
  }
`

const DataCell = styled.div<{ $align: 'left' | 'center' }>`
  display: flex;
  align-items: center;
  justify-content: ${(props) =>
    props.$align === 'center' ? 'center' : 'flex-start'};
  padding: 0 12px;
  min-width: 0;

  @container (max-width: 560px) {
    padding: 0 8px;
  }
`

const EmptyWrap = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
`

interface EquipmentRowItemProps {
  row: EquipmentRow
  typeName?: string
  index: number
  start: number
  isEven: boolean
  shipSummaryMap: Record<number, ShipSummary>
  airbaseList: ReadonlyArray<AirbaseSummary | undefined>
  language: string
  tRes: TFunction
  tPlugin: TFunction
  measureElement: (node: Element | null) => void
}

const EquipmentRowItem: React.FC<EquipmentRowItemProps> = React.memo(
  ({
    row,
    typeName,
    index,
    start,
    isEven,
    shipSummaryMap,
    airbaseList,
    language,
    tRes,
    tPlugin,
    measureElement,
  }) => (
    <DataRow
      role="row"
      aria-rowindex={index + 2}
      data-index={index}
      data-equip-id={row.api_id}
      ref={measureElement}
      $isEven={isEven}
      style={{ transform: `translateY(${start}px)` }}
    >
      <DataCell role="cell" $align="left">
        <EquipmentNameCell
          row={row}
          typeName={typeName}
          language={language}
          tRes={tRes}
          tPlugin={tPlugin}
        />
      </DataCell>
      <DataCell role="cell" $align="center">
        <EquipmentTotalCell total={row.total} />
      </DataCell>
      <DataCell role="cell" $align="center">
        <EquipmentFreeCell free={row.free} />
      </DataCell>
      <DataCell role="cell" $align="left">
        <EquipmentStateCell
          row={row}
          shipSummaryMap={shipSummaryMap}
          airbaseList={airbaseList}
          language={language}
          tRes={tRes}
          tPlugin={tPlugin}
        />
      </DataCell>
    </DataRow>
  ),
)

export interface EquipmentTableProps {
  rows: EquipmentRow[]
  equipTypes: Record<string, { api_name?: string } | undefined>
  hasAnyEquipment: boolean
  filterResetKey: string
  sortKey: SortKey
  sortDirection: SortDirection
  onSortChange: (key: Exclude<SortKey, 'default'>) => void
  onResetFilters: () => void
}

export const EquipmentTable: React.FC<EquipmentTableProps> = ({
  rows,
  equipTypes,
  hasAnyEquipment,
  filterResetKey,
  sortKey,
  sortDirection,
  onSortChange,
  onResetFilters,
}) => {
  const { t, i18n } = useTranslation('poi-plugin-item-info')
  const { t: tRes } = useTranslation('resources')
  const language = i18n.language
  const scrollRef = useRef<HTMLDivElement>(null)

  // Lift owner lookup subscriptions once for the entire table so scrolling
  // and Redux ticks do not trigger hundreds of OwnerChip subscribers.
  const shipSummaryMap = useSelector(shipSummaryMapSelector)
  const airbaseList = useSelector(airbaseSummaryListSelector)

  const getItemKey = useCallback(
    (index: number) => rows[index]?.api_id ?? index,
    [rows],
  )

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 68,
    overscan: 8,
    initialRect: { width: 800, height: 600 },
    getItemKey,
  })

  // Reset scroll position when active filter or sort criteria change so a
  // shortened list never lands past its new bottom.
  useLayoutEffect(() => {
    rowVirtualizer.scrollToOffset(0)
  }, [filterResetKey, rowVirtualizer])

  const headers: Array<{
    key: 'name' | 'total' | 'free' | 'state'
    label: string
    align: 'left' | 'center'
    sortable: boolean
  }> = [
    { key: 'name', label: t('Name'), align: 'left', sortable: true },
    { key: 'total', label: t('Total'), align: 'center', sortable: true },
    { key: 'free', label: t('Free'), align: 'center', sortable: true },
    { key: 'state', label: t('State'), align: 'left', sortable: false },
  ]

  const renderSortHandler = (key: 'name' | 'total' | 'free') => ({
    onClick: () => onSortChange(key),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onSortChange(key)
      }
    },
  })

  if (rows.length === 0) {
    return (
      <EmptyWrap>
        <NonIdealState
          icon={hasAnyEquipment ? 'filter' : 'box'}
          title={t(
            hasAnyEquipment ? 'No matching equipment' : 'No equipment data',
          )}
          action={
            hasAnyEquipment ? (
              <Button icon="reset" onClick={onResetFilters}>
                {t('Reset filters')}
              </Button>
            ) : undefined
          }
        />
      </EmptyWrap>
    )
  }

  return (
    <ScrollContainer ref={scrollRef} data-equipment-scroll="">
      <TableInner
        role="table"
        aria-label={t('Equipment Info')}
        aria-rowcount={rows.length + 1}
      >
        <HeaderRow role="row" aria-rowindex={1}>
          {headers.map((header) => {
            const isActive = sortKey === header.key
            const sortTint = isActive ? sortDirection : undefined
            const ariaSort = !header.sortable
              ? undefined
              : isActive
                ? sortDirection === 'asc'
                  ? 'ascending'
                  : 'descending'
                : 'none'
            return (
              <HeaderCell
                key={header.key}
                role="columnheader"
                tabIndex={header.sortable ? 0 : undefined}
                aria-sort={ariaSort}
                $align={header.align}
                $sortable={header.sortable}
                $sortTint={sortTint}
                {...(header.sortable && header.key !== 'state'
                  ? renderSortHandler(header.key)
                  : {})}
              >
                <span>{header.label}</span>
                {isActive && (
                  <SortArrow aria-hidden="true">
                    {sortDirection === 'asc' ? '▲' : '▼'}
                  </SortArrow>
                )}
              </HeaderCell>
            )
          })}
        </HeaderRow>

        <VirtualBody
          role="rowgroup"
          style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const row = rows[virtualRow.index]
            if (!row) return null
            return (
              <EquipmentRowItem
                key={virtualRow.key}
                row={row}
                typeName={equipTypes[String(row.typeId)]?.api_name}
                index={virtualRow.index}
                start={virtualRow.start}
                isEven={virtualRow.index % 2 === 1}
                shipSummaryMap={shipSummaryMap}
                airbaseList={airbaseList}
                language={language}
                tRes={tRes}
                tPlugin={t}
                measureElement={rowVirtualizer.measureElement}
              />
            )
          })}
        </VirtualBody>
      </TableInner>
    </ScrollContainer>
  )
}
