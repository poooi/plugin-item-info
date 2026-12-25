import React, { useCallback, useDeferredValue, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import styled from 'styled-components'
import { constSelector } from 'views/utils/selectors'

import {
  equipTypeOptionsSelector,
  lockFilterSelector,
  ownedRowsSelector,
  sortRows,
  typeFilterSelector,
} from '../selectors'
import type {
  ImproveFilter,
  SortDirection,
  SortKey,
  UsageFilter,
} from '../types'
import {
  boolArray2Int,
  buildSearchForms,
  createIndexedNameMatcher,
  type SearchIndexEntry,
} from '../utils'
import { Toolbar } from './components/toolbar'
import { EquipmentTable } from './table'

const RootContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  overflow: hidden;
  font-size: 14px;
  line-height: 1.4;
  background-color: var(
    --poi-background-color,
    ${(props) =>
      props.theme.variant === 'light'
        ? props.theme.LIGHT_GRAY5
        : props.theme.DARK_GRAY2}
  );
  color: ${(props) =>
    props.theme.variant === 'light'
      ? props.theme.DARK_GRAY1
      : props.theme.LIGHT_GRAY5};
`

const saveConfig = (name: string, value: unknown) => {
  window.config.set(`plugin.ItemInfo.${name}`, value)
}

export const ItemInfoApp: React.FC = () => {
  const { t: tRes, i18n } = useTranslation('resources')
  const language = i18n.language

  const constState = useSelector(constSelector)
  const equipTypes = constState?.$equipTypes ?? {}
  const ownedRows = useSelector(ownedRowsSelector)
  const typeOptions = useSelector(equipTypeOptionsSelector)
  const typeFilter = useSelector(typeFilterSelector)
  const lockFilter = useSelector(lockFilterSelector)

  const [searchQuery, setSearchQuery] = useState('')
  const deferredSearchQuery = useDeferredValue(searchQuery)
  const [usageFilter, setUsageFilter] = useState<UsageFilter>('all')
  const [improveFilter, setImproveFilter] = useState<ImproveFilter>('all')
  const [sortKey, setSortKey] = useState<SortKey>('default')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')

  // Precompute localized names and wanakana search forms from master $equips
  // (which only changes on game start or language switch) so ship equip swaps,
  // lock toggles, and keystrokes never trigger per-row kana conversions.
  const masterEquips = constState?.$equips
  const searchIndex = useMemo(() => {
    const map = new Map<number, SearchIndexEntry>()
    if (!masterEquips) return map
    for (const equip of Object.values(masterEquips)) {
      if (!equip) continue
      const localizedName = tRes(equip.api_name, { keySeparator: 'chiba' })
      map.set(equip.api_id, {
        rawName: equip.api_name,
        localizedName,
        forms: buildSearchForms(equip.api_name, localizedName),
      })
    }
    return map
    // language ensures translated names refresh cleanly on locale switch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [masterEquips, tRes, language])

  const matcher = useMemo(
    () => createIndexedNameMatcher(deferredSearchQuery),
    [deferredSearchQuery],
  )

  const filteredAndSortedRows = useMemo(() => {
    const hasQuery = Boolean(deferredSearchQuery.trim())
    const filtered = ownedRows.filter((row) => {
      if (!typeFilter[row.iconId]) return false
      if (usageFilter === 'equipped' && row.active === 0) return false
      if (usageFilter === 'free' && row.free === 0) return false
      if (improveFilter === 'improved' && !row.hasLevel) return false
      if (hasQuery) {
        const entry = searchIndex.get(row.api_id)
        if (!entry || !matcher(entry)) return false
      }
      return true
    })

    return sortRows(
      filtered,
      sortKey,
      sortDirection,
      (row) =>
        searchIndex.get(row.api_id)?.localizedName ??
        tRes(row.api_name, { keySeparator: 'chiba' }),
      language,
    )
  }, [
    ownedRows,
    typeFilter,
    usageFilter,
    improveFilter,
    deferredSearchQuery,
    searchIndex,
    matcher,
    sortKey,
    sortDirection,
    tRes,
    language,
  ])

  const summary = useMemo(() => {
    let total = 0
    let free = 0
    for (const row of filteredAndSortedRows) {
      total += row.total
      free += row.free
    }
    return { types: filteredAndSortedRows.length, total, free }
  }, [filteredAndSortedRows])

  const typesModified = useMemo(
    () => typeOptions.some((opt) => !typeFilter[opt.iconId]),
    [typeOptions, typeFilter],
  )

  const lockModified = !lockFilter[0] || !lockFilter[1]

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    typesModified ||
    lockModified ||
    usageFilter !== 'all' ||
    improveFilter !== 'all' ||
    sortKey !== 'default'

  const filterResetKey = useMemo(
    () =>
      [
        deferredSearchQuery.trim(),
        typeFilter.map((v) => (v ? '1' : '0')).join(''),
        `${lockFilter[0] ? 1 : 0}${lockFilter[1] ? 1 : 0}`,
        usageFilter,
        improveFilter,
        sortKey,
        sortDirection,
      ].join('|'),
    [
      deferredSearchQuery,
      typeFilter,
      lockFilter,
      usageFilter,
      improveFilter,
      sortKey,
      sortDirection,
    ],
  )

  const handleToggleType = useCallback(
    (iconId: number) => {
      const next = typeFilter.slice()
      next[iconId] = !next[iconId]
      saveConfig('typeV2', next)
    },
    [typeFilter],
  )

  const handleSelectOnlyType = useCallback(
    (iconId: number) => {
      const next = typeFilter.map((_, index) => index === iconId)
      saveConfig('typeV2', next)
    },
    [typeFilter],
  )

  const handleSelectAllTypes = useCallback(() => {
    saveConfig(
      'typeV2',
      typeFilter.map(() => true),
    )
  }, [typeFilter])

  const handleDeselectAllTypes = useCallback(() => {
    saveConfig(
      'typeV2',
      typeFilter.map(() => false),
    )
  }, [typeFilter])

  // Exclusive filter toggles: clicking Locked shows locked-only; clicking it
  // again clears the filter back to showing both locked and unlocked items.
  const handleToggleLock = useCallback(
    (index: 0 | 1) => {
      const isOnlyLocked = lockFilter[0] && !lockFilter[1]
      const isOnlyUnlocked = !lockFilter[0] && lockFilter[1]
      let next: [boolean, boolean]
      if (index === 0) {
        next = isOnlyLocked ? [true, true] : [true, false]
      } else {
        next = isOnlyUnlocked ? [true, true] : [false, true]
      }
      saveConfig('lock', boolArray2Int(next))
    },
    [lockFilter],
  )

  const handleUsageToggle = useCallback((usage: 'equipped' | 'free') => {
    setUsageFilter((prev) => (prev === usage ? 'all' : usage))
  }, [])

  const handleImproveToggle = useCallback(() => {
    setImproveFilter((prev) => (prev === 'all' ? 'improved' : 'all'))
  }, [])

  const handleSortChange = useCallback(
    (key: Exclude<SortKey, 'default'>) => {
      if (sortKey !== key) {
        setSortKey(key)
        setSortDirection(key === 'name' ? 'asc' : 'desc')
      } else if (sortDirection === (key === 'name' ? 'asc' : 'desc')) {
        setSortDirection(key === 'name' ? 'desc' : 'asc')
      } else {
        setSortKey('default')
        setSortDirection('asc')
      }
    },
    [sortKey, sortDirection],
  )

  const handleResetAll = useCallback(() => {
    setSearchQuery('')
    setUsageFilter('all')
    setImproveFilter('all')
    setSortKey('default')
    setSortDirection('asc')
    if (typesModified) {
      saveConfig(
        'typeV2',
        typeFilter.map(() => true),
      )
    }
    if (lockModified) {
      saveConfig('lock', boolArray2Int([true, true]))
    }
  }, [typesModified, lockModified, typeFilter])

  return (
    <RootContainer id="poi-plugin-item-info" className="item-info">
      <Toolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        typeOptions={typeOptions}
        typeFilter={typeFilter}
        onToggleType={handleToggleType}
        onSelectOnlyType={handleSelectOnlyType}
        onSelectAllTypes={handleSelectAllTypes}
        onDeselectAllTypes={handleDeselectAllTypes}
        lockFilter={lockFilter}
        onToggleLock={handleToggleLock}
        usageFilter={usageFilter}
        onUsageToggle={handleUsageToggle}
        improveFilter={improveFilter}
        onImproveToggle={handleImproveToggle}
        hasActiveFilters={hasActiveFilters}
        onResetAll={handleResetAll}
        summaryTypes={summary.types}
        summaryTotal={summary.total}
        summaryFree={summary.free}
      />
      <EquipmentTable
        rows={filteredAndSortedRows}
        equipTypes={equipTypes}
        hasAnyEquipment={
          Object.keys(constState?.$equips ?? {}).length > 0 &&
          (ownedRows.length > 0 || lockModified)
        }
        filterResetKey={filterResetKey}
        sortKey={sortKey}
        sortDirection={sortDirection}
        onSortChange={handleSortChange}
        onResetFilters={handleResetAll}
      />
    </RootContainer>
  )
}

export const reactClass = ItemInfoApp

export default ItemInfoApp
