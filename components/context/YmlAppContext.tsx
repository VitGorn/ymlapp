import * as React from 'react'
import {
    IStartLoadedFromLocalStorage,
    IYmlAppContextData,
} from '../types'
import ToasterService from '@/components/services/ToasterService'
import NotificationsService from '@/components/services/NotificationsService'
import YmlLocalStorage from '@/components/services/YmlLocalStorage'

export const YmlAppContext = React.createContext<IYmlAppContextData | null>(null)

export async function createAppContextData (): Promise<IYmlAppContextData> {

    const ls = new YmlLocalStorage()

    const data: IStartLoadedFromLocalStorage|null = await ls.getAppInfo()
    //TODO проверить
    //if (currentDeviceId && (!data.devices || !data.devices[currentDeviceId])) {
    //    setCurrentDeviceId(null)
    //}

    return {
        //config
        devices: data? data.devices : {},
        wifiNets: data? data.wifiNets : {},
        webClientIsLogIn: data? data.webClientIsLogIn : false,
        webMyEmail: data ? data.webMyEmail : false,
        webMyName: data ? data.webMyName : false,
        webMyAuthKey: data ? data.webMyAuthKey : false,

        //services
        localStorage: ls,
        toaster: new ToasterService(),
        notificationService: new NotificationsService(),
    }
}
