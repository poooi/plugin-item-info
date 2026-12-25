import { createSelector } from 'reselect'

const shipDataCache = new Map<number, (s: any) => any>()

export const poiSelectors = {
  configSelector: (s: any) => s.config,
  constSelector: (s: any) => s.const,
  equipsSelector: (s: any) => s.info?.equips,
  shipDataSelectorFactory: (shipId: number) => {
    let selector = shipDataCache.get(shipId)
    if (!selector) {
      selector = createSelector(
        [(s: any) => s.info?.ships?.[shipId], (s: any) => s.const],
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
  },
  shipsSelector: (s: any) => s.info?.ships,
  stateSelector: (s: any) => s,
}
