import { createSelector } from 'reselect'

export const stateSelector = (s: any) => s
export const configSelector = (s: any) => s.config
export const constSelector = (s: any) => s.const
export const shipsSelector = (s: any) => s.info?.ships
export const equipsSelector = (s: any) => s.info?.equips

const shipDataCache = new Map<number, (s: any) => any>()

export const shipDataSelectorFactory = (shipId: number) => {
  let selector = shipDataCache.get(shipId)
  if (!selector) {
    selector = createSelector(
      [(s: any) => s.info?.ships?.[shipId], constSelector],
      (ship, constState) => {
        const $ships = constState?.$ships
        return $ships && typeof ship === 'object' && ship
          ? [ship, $ships[ship.api_ship_id ?? -1]]
          : undefined
      },
    )
    shipDataCache.set(shipId, selector)
  }
  return selector
}
