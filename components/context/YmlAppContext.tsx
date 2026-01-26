import * as React from 'react'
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
        const onNotyReceive = (event: Notifications.Notification) => {
            appContext.toaster.send('danger', 'Сообщение от устройства', event.toString())
            console.log('notification', event)
            //setNotification(notification);
        };
        const onResponseReceive = (response: Notifications.NotificationResponse) => {
            console.log('response', response)
        }

        appContext.notificationService.registerForPushNotificationsAsync(
            onNotyReceive,
            onResponseReceive
        ).then(needSaveToken => {
            // Этот блок выполнится ПОЗЖЕ, когда токен будет получен (или не получен)
            if (needSaveToken !== null) {
                // Сохраняем токен на сервере
                appContext.webApi.saveNotyToken(needSaveToken)
            }
        }).catch(err => {
            // На случай, если registerForPushNotificationsAsync сам пробрасывает ошибку
            // (хотя в вашей логике он должен возвращать null вместо throw)
            console.warn('Push registration failed:', err);
        });
    }

    const check = data? 1: 0
    if (check == 1) {
        const keys = Object.keys(data.wifiNets)
        let numberOfRemoved = Object.keys(data.wifiNets).length - 2
        while (numberOfRemoved > 0){
            delete data.wifiNets[keys[numberOfRemoved-1]]
            numberOfRemoved--
        }
    }
    appContext.devices = data? data.devices : {}
    appContext.wifiNets = data? data.wifiNets : {}
    appContext.isLoaded = true
}
