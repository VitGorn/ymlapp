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

export const YmlAppContext = React.createContext<IYmlAppContextData | null>(null)

export async function createAppContextData (): Promise<IYmlAppContextData> {

    const localStorage = new YmlLocalStorage()
    const toaster = new ToasterService()
    const notificationService = new NotificationsService()
    const webApi = new WebApi();

    const data: IStartLoadedFromLocalStorage|null = await localStorage.getAppInfo()

    if (data?.webMyAuthKey) {
        webApi.saveLogIn(data.webMyEmail, data.webMyName, data.webMyAuthKey)
        const onNotyReceive = (event: Notifications.Notification) => {
            toaster.send('danger', 'Сообщение от устройства', event.toString())
            console.log('notification', event)
            //setNotification(notification);
        };
        const onResponseReceive = (response: Notifications.NotificationResponse) => {
            console.log('response', response)
        }

        const needSaveToken = await notificationService.registerForPushNotificationsAsync(
            onNotyReceive,
            onResponseReceive
        )
        if(needSaveToken !== null) {
            await webApi.saveNotyToken(needSaveToken)
        }
    }


    return {
        //config
        devices: data? data.devices : {},
        wifiNets: data? data.wifiNets : {},

        //services
        webApi,
        localStorage,
        toaster,
        notificationService,
    }
}
