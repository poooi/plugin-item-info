declare module 'views/components/etc/window-env' {
  import type { Context } from 'react'

  export const WindowEnv: Context<{ window: Window }>
}

declare module 'views/env-parts/i18next' {
  import type { i18n } from 'i18next'

  const i18nextInstance: i18n
  export default i18nextInstance
}

declare module 'views/components/etc/overlay' {
  export { Tooltip, Popover, Dialog } from '@blueprintjs/core'
}

declare module 'views/components/etc/icon' {
  import type { ComponentType } from 'react'

  export interface SlotitemIconProps {
    slotitemId?: number
    className?: string
    alt?: string
  }

  export const SlotitemIcon: ComponentType<SlotitemIconProps>
}

declare module 'views/utils/selectors' {
  import type { APISlotItem } from 'kcsapi/api_get_member/require_info/response'
  import type { APIShip } from 'kcsapi/api_port/port/response'
  import type {
    APIMstMaparea,
    APIMstShip,
    APIMstSlotitem,
    APIMstSlotitemEquiptype,
  } from 'kcsapi/api_start2/getData/response'
  import type { Selector } from 'reselect'

  export interface Dictionary<T> {
    [index: string]: T
  }

  export interface APIPlaneInfo {
    api_slotid: number
    api_state?: number
    api_count?: number
    api_max_count?: number
    api_cond?: number
  }

  export interface APIAirBase {
    api_area_id?: number
    api_rid?: number
    api_name?: string
    api_distance?: { api_base?: number; api_bonus?: number }
    api_action_kind?: number
    api_plane_info?: APIPlaneInfo[]
  }

  export interface IConstState {
    $equips?: Dictionary<APIMstSlotitem>
    $equipTypes?: Dictionary<APIMstSlotitemEquiptype>
    $mapareas?: Dictionary<APIMstMaparea>
    $ships?: Dictionary<APIMstShip>
  }

  export interface IInfoState {
    ships?: Dictionary<APIShip>
    equips?: Dictionary<APISlotItem>
    airbase?: APIAirBase[]
  }

  export interface IState {
    const?: IConstState
    info?: IInfoState
    config?: any
  }

  export type IShipData = [APIShip?, APIMstShip?]

  export const configSelector: Selector<IState, any, []>
  export const constSelector: Selector<IState, IConstState | undefined, []>
  export const shipsSelector: Selector<
    IState,
    Dictionary<APIShip> | undefined,
    []
  >
  export const equipsSelector: Selector<
    IState,
    Dictionary<APISlotItem> | undefined,
    []
  >
  export const shipDataSelectorFactory: (
    id: number,
  ) => Selector<IState, IShipData | undefined, []>
  export const stateSelector: Selector<IState, IState, []>
}
