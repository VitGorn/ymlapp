import { EmitterSubscription, NativeEventEmitter, NativeModules } from 'react-native'


const YcBleNative = NativeModules.YcBle || NativeModules.YcBleModule || NativeModules.YCBle || {};

const safeNativeModule = {
    ...YcBleNative,
    addListener: YcBleNative.addListener || (() => {}),
    removeListeners: YcBleNative.removeListeners || (() => {})
};

export const YC_BLE_EVENT_CHANGE_STATE = 'bleChangeState'
export const YC_BLE_EVENT_CHANGE_CONNECTED = 'bleChangeConnected'
export const YC_BLE_EVENT_START_SCAN = 'bleStartScan'
export const YC_BLE_EVENT_END_SCAN = 'bleEndScan'
export const YC_BLE_EVENT_CHANGE_AUTH = 'bleAuth'
export const YC_BLE_EVENT_ERROR = 'bleError'
export const YC_BLE_EVENT_FIND_DEVICE = 'bleFindDevice'
export const YC_BLE_EVENT_GET_INSTALL_CONTENT_OK = 'bleInstallContentOk'

//events data
export type YcBleDataChangeState = {
    state: string
}
export type YcBleDataChangeConnected = {
    connected: boolean
}
export type YcBleDataStartScan = {}
export type YcBleDataEndScan = {}
export type YcBleDataChangeAuth = {
    id: number,
    guid: string,
    ssid: string
}
export type YcBleDataError = {
    title: string,
    error: string
}
export type YcBleDataFindDevice = {}
export type YcBleDataInstallResult = {
    result: number
}
export type YcBleDataInstallContentOk = {
    offset: number
}

//all events
export interface YcBleEventData {
    [YC_BLE_EVENT_CHANGE_STATE]: YcBleDataChangeState,
    [YC_BLE_EVENT_CHANGE_CONNECTED]: YcBleDataChangeConnected,
    [YC_BLE_EVENT_START_SCAN]: YcBleDataStartScan,
    [YC_BLE_EVENT_END_SCAN]: YcBleDataEndScan,
    [YC_BLE_EVENT_CHANGE_AUTH]: YcBleDataChangeAuth,
    [YC_BLE_EVENT_ERROR]: YcBleDataError,
    [YC_BLE_EVENT_FIND_DEVICE]: YcBleDataFindDevice,
    [YC_BLE_EVENT_GET_INSTALL_CONTENT_OK]: YcBleDataInstallContentOk,

}

export default class YcBleEventEmitter extends NativeEventEmitter{

    public constructor () {
        super(safeNativeModule as any)
    }

    public addListener<E extends keyof YcBleEventData>(
        eventType: E,
        listener: (data: YcBleEventData[E]) => void,
        context?: any,
    ): EmitterSubscription {
        return super.addListener(eventType, listener, context)
    }

    public removeAllListeners<E extends keyof YcBleEventData>(eventType: E): void {
        super.removeAllListeners(eventType as string)
    }

    public clearAllListeners(): void {
        super.removeAllListeners(YC_BLE_EVENT_CHANGE_STATE)
        super.removeAllListeners(YC_BLE_EVENT_CHANGE_CONNECTED)
        super.removeAllListeners(YC_BLE_EVENT_START_SCAN)
        super.removeAllListeners(YC_BLE_EVENT_END_SCAN)
        super.removeAllListeners(YC_BLE_EVENT_CHANGE_AUTH)
        super.removeAllListeners(YC_BLE_EVENT_ERROR)
        super.removeAllListeners(YC_BLE_EVENT_FIND_DEVICE)
        super.removeAllListeners(YC_BLE_EVENT_GET_INSTALL_CONTENT_OK)
    }

    public emit<E extends keyof YcBleEventData>(eventType: E, data: YcBleEventData[E]): void {
        super.emit(eventType, data)
    }
}