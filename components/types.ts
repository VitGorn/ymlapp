import ToasterService from '@/components/services/ToasterService'
import NotificationsService from '@/components/services/NotificationsService'
import YmlLocalStorage from '@/components/services/YmlLocalStorage'
import WebApi from '@/components/services/WebApi'
import BlueTooth from '@/components/services/bluetooth/BlueTooth'

export type TDeviceParamType = "deviceInstancesDisplayTumbler" |
    "deviceInstancesControlVal" | "deviceInstancesDisplayVal"

export type TDeviceType = "yml-tr" | "yml-tr-c" | "yml-uh" | "yml-ot" | "pwt-sf" | "pwt-swf" | "STEN3" | "STEN3Heater"

export interface IYmlAppContextData {
    isLoaded: boolean
    devices: TDevicesList
    wifiNets: TWifiNetsList

    //services
    bleClient: BlueTooth
    webApi: WebApi
    localStorage: YmlLocalStorage
    toaster: ToasterService
    notificationService: NotificationsService
}

export interface IAttachedDevice {
  myId: number,
  GUID: string,
  type: string,
}

export interface IClientDeviceParam {
  param: string,
  type: TDeviceParamType,
  name: string,
  value: string,
  updatedAt: number,
}

export interface IClientDeviceSensor {
  id: number,
  device_instance_id: number,
  type: number,
  num: number
  name: string | null,
  value1: string,
  buttery: string,
  value3: string,
  deleted: 1 | 0,
  role: string,
  created_at: number | null,
  updated_at: number | null,
}

export interface IClientDevice {
  id : number,
  nameFromUser: string | null
  nameFromDeviceType: string
  onlineAt: number
  existSchedule: boolean
  tempNoty: boolean
  deviceCode: TDeviceType
  curSoft: string | null
  nextSoft: string | null
  params: { [key in string]: IClientDeviceParam }
  sensors: IClientDeviceSensor[]
}

export interface IWifiSetting {
  ssid: string
  pass: string
}

export interface IDropdownItem<V> {
  value: V
  name: string
  icon?: string
  variant?: 'success' | 'info' | 'warning' | 'danger' | 'cancel'
}

export interface IChartPoint {
  x: number
  y: number
}

export type TDeviceSchedule = {
  [day in number]: { [hour in number]: number }
}

export type TScheduleSelectedItems = {
  [day in number]: { [hour in number]: true }
}

export type TSelectedScheduleItem = {
  hour: number
  day: number
}

export type TCbOnDeviceAuth = (id: number, guid: string, type: string) => void
export type TCbWiFiSave = (ssid: string, pass: string) => void
export type TCbVoid = () => void
export type TCbEndInstall = (result: boolean) => void
export type TCbGoToInstallSoft = (version: string) => void
export type TCbSelectDevice = (deviceId: number, deviceType: string) => void
export type TCbStartCreateDevice = (deviceType: string) => void
export type TCbSelectDeviceType = (deviceType: string) => void
export type TCbChangeBooleanControlValue = (value: boolean) => void
export type TCbChangeNumberControlValue = (value: number) => void
export type TCbChangeStringControlValue = (value: string) => void
export type TCbOnConfirm = () => void
export type TCbChangeDropdownValue<V> = (value: V) => void


export type TDevicesList = { [key in number]: IAttachedDevice }
export type TWifiNetsList = { [ssid in string]: string }
export interface IStartLoadedFromLocalStorage {
  devices: TDevicesList,
  wifiNets: TWifiNetsList,
  webClientIsLogIn: boolean,
  webMyEmail: string | false,
  webMyName: string | false,
  webMyAuthKey: string | false,
}
export type TStartLoadedFromLocalStorageKeys = keyof IStartLoadedFromLocalStorage

//for api
export interface IApiBadResponse {
  ok: 0,
  error: string
}
export interface IApiOldBadResponse {
  ok: 0,
  errors: string[]
}


export interface IApiGoodResponse {
  ok: 1,
}

export type TApiDeviceInfoParams = { [key in string]: string | number | boolean }

export interface IApiNextVersionInfoResponse extends IApiGoodResponse {
  version: string | null;
}
export interface IApiNextSoftLengthResponse extends IApiGoodResponse {
  l: number | null;
}

export interface IApiCheckEmailResponse extends IApiGoodResponse {
  isNew: boolean,
  isActivatedUser: boolean,
}

export interface IApiComplexLoginResponse extends IApiGoodResponse {
  trial: boolean,
  paid: boolean,
  userName: string,
  authKey: string,
}

export interface IApiCheckPaidResponse extends IApiGoodResponse {
  paid: boolean,
  trial: boolean,
  paidEnd: number,
  trialEnd: number,
}

export interface IApiClientDevicesResponse extends IApiGoodResponse {
  devices: IClientDevice[]
}
export interface IApiClientDeviceResponse extends IApiGoodResponse {
  device: IClientDevice
}

export interface IApiOneDeviceChart {
  label: string,
  values: IChartPoint[]
}

export interface IApiDeviceChartResponse extends IApiGoodResponse {
  points: IApiOneDeviceChart[],
  sensorsChart: {
    [sensorNum in number]: {
      [valueNum in number]: IChartPoint[]
    }
  }
  needChart: boolean
}

export interface IApiDeviceScheduleResponse extends IApiGoodResponse {
  schedule: TDeviceSchedule,
}

export interface IApiUserSettings extends IApiGoodResponse {
  zones: {[zone in string]: string}
  offset: {[zone in string]: number}
  client: {
    timeZone: string
  }
}

export interface IWebUser {
    email: string
    name: string
    authKey: string
}
