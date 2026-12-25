import type { APIMstSlotitem } from 'kcsapi/api_start2/getData/response'

export type LockFilter = [boolean, boolean]

export type UsageFilter = 'all' | 'equipped' | 'free'

export type ImproveFilter = 'all' | 'improved'

export type SortKey = 'default' | 'name' | 'total' | 'free'

export type SortDirection = 'asc' | 'desc'

export interface ItemStatEntry {
  key: string
  label: string
  value: string
  rawValue: number
}

export interface EquipmentRow extends APIMstSlotitem {
  iconId: number
  typeId: number
  hasAlv: boolean
  hasLevel: boolean
  total: number
  active: number
  free: number
  lvCount: Record<number, number>
  lvShip: Record<number, Record<number, number>>
  lvFree: Record<number, number>
  maxLevel: number
  maxAlv: number
}

export interface EquipmentTypeOption {
  iconId: number
  label: string
  typeNames: string[]
  ownedTypes: number
  ownedItems: number
}

export interface ShipOwnerInfo {
  id: number
  level: number
  name: string
  count: number
  isAirbase: boolean
  area?: string
}
