import { NativeEventEmitter, EmitterSubscription, NativeModules } from 'react-native'

const YcInstallNative = NativeModules.YcInstall || NativeModules.YcInstallModule || {};

const safeNativeModule = {
    ...YcInstallNative,
    addListener: YcInstallNative.addListener || (() => {}),
    removeListeners: YcInstallNative.removeListeners || (() => {})
};

export const YC_INSTALL_GET_SOFT_LENGTH = 'installGetSoftLength'
export const YC_INSTALL_GET_SOFT_CONTENT_C = 'installGetSoftContentC'
export const YC_INSTALL_GET_SOFT_CONTENT = 'installGetSoftContent'
export const YC_INSTALL_SEND_SOFT_PART = 'installSendSoftPart'
export const YC_INSTALL_START_SEND_CONTENT = 'installStart'
export const YC_INSTALL_FATAL_ERROR = 'installFatalError'
export const YC_INSTALL_RESULT = 'installResult'


//events data
export type YcInstallGetSoftLength = {
    length: number
}
export type YcInstallGetSoftContent = {
    content: string
}
export type YcInstallGetSoftContentC = {
    content: Uint8Array
}
export type YcInstallSendSoftPart = {
    sending: number
}
export type YcInstallStart = {}
export type YcInstallFatalError = {
    error: string
}
export type YcInstallResult = {
    result: boolean
}


//all events
export interface YcInstallEventData {
    [YC_INSTALL_GET_SOFT_LENGTH]: YcInstallGetSoftLength,
    [YC_INSTALL_GET_SOFT_CONTENT_C]: YcInstallGetSoftContentC,
    [YC_INSTALL_GET_SOFT_CONTENT]: YcInstallGetSoftContent,
    [YC_INSTALL_SEND_SOFT_PART]: YcInstallSendSoftPart,
    [YC_INSTALL_START_SEND_CONTENT]: YcInstallStart,
    [YC_INSTALL_FATAL_ERROR]: YcInstallFatalError,
    [YC_INSTALL_RESULT]: YcInstallResult,
}

export default class YcInstallEventEmitter extends NativeEventEmitter{

     public constructor() {
        super(safeNativeModule as any);
    }
    
    public addListener<E extends keyof YcInstallEventData>(
        eventType: E,
        listener: (data: YcInstallEventData[E]) => void,
        context?: any,
    ): EmitterSubscription {
        return super.addListener(eventType, listener, context)
    }

    public removeAllListeners<E extends keyof YcInstallEventData>(eventType: E): void {
        super.removeAllListeners(eventType as string)
    }

    public clearAllListeners(): void {
        super.removeAllListeners(YC_INSTALL_GET_SOFT_LENGTH)
        super.removeAllListeners(YC_INSTALL_GET_SOFT_CONTENT)
        super.removeAllListeners(YC_INSTALL_GET_SOFT_CONTENT_C)
        super.removeAllListeners(YC_INSTALL_START_SEND_CONTENT)
        super.removeAllListeners(YC_INSTALL_SEND_SOFT_PART)
        super.removeAllListeners(YC_INSTALL_FATAL_ERROR)
        super.removeAllListeners(YC_INSTALL_RESULT)
    }

    public emit<E extends keyof YcInstallEventData>(eventType: E, data: YcInstallEventData[E]): void {
        super.emit(eventType, data)
    }
}