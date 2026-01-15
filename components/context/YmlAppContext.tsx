import * as React from 'react'
import { Platform } from 'react-native'
import {
    IStartLoadedFromLocalStorage,
    IYmlAppContextData,
} from '../types'
import ToasterService from '@/components/services/ToasterService'
import NotificationsService from '@/components/services/NotificationsService'
import YmlLocalStorage from '@/components/services/YmlLocalStorage'
import * as Notifications from 'expo-notifications'
import WebApi from '@/components/services/WebApi'
import BlueTooth from '@/components/services/bluetooth/BlueTooth'

const isWeb = Platform.OS === 'web'


/**
 * Этот контекст не привязан к state Layout или любой другой компоненты, Поэтому его
 * модификация не вызывает рендеринга. Часть данных контекста не требует изменения, но есть
 * *Manager, обновления из них передаются в компоненты через
 * callbacks\events Привязка к callbacks\events происходит в нужном компоненте
 * @private
 */
export let appContext: IYmlAppContextData = createDefaultAppContextData()

export const YmlAppContext = React.createContext<IYmlAppContextData>(appContext)

function createDefaultAppContextData (): IYmlAppContextData {
    console.log('createDefaultAppContextData')

    const localStorage = new YmlLocalStorage()
    const toaster = new ToasterService()
    const notificationService = new NotificationsService()
    const webApi = new WebApi();
    const bleClient = new BlueTooth()


    return {
        isLoaded: false,
        //config
        devices: {},
        wifiNets: {},

        //services
        bleClient,
        webApi,
        localStorage,
        toaster,
        notificationService,
    }
}


export async function loadAppContextData (): Promise<void> {

    const data: IStartLoadedFromLocalStorage|null = await appContext.localStorage.getAppInfo()

    if (data?.webMyAuthKey) {
        appContext.webApi.saveLogIn(data.webMyEmail, data.webMyName, data.webMyAuthKey)
        
        // Push notifications only for mobile platforms
        if (!isWeb) {
            const onNotyReceive = (event: Notifications.Notification) => {
                appContext.toaster.send('danger', 'Сообщение от устройства', event.toString())
                console.log('notification', event)
            };
            const onResponseReceive = (response: Notifications.NotificationResponse) => {
                console.log('response', response)
            }

            const needSaveToken = await appContext.notificationService.registerForPushNotificationsAsync(
                onNotyReceive,
                onResponseReceive
            )
            if(needSaveToken !== null) {
                await appContext.webApi.saveNotyToken(needSaveToken)
            }
        }
    }

    appContext.devices = data? data.devices : {}
    appContext.wifiNets = data? data.wifiNets : {}
    appContext.isLoaded = true
}
