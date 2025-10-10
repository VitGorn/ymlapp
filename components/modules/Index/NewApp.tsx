import React, { useContext, useEffect, useState } from 'react'
import FlashMessage from 'react-native-flash-message'

//yml-c services
import WebApi from '@/components/services/WebApi'

//yml-c components
import {
    IApiBadResponse,
    IApiGoodResponse,
    IStartLoadedFromLocalStorage,
    TDevicesList,
    TWifiNetsList,
} from '@/components/types'
import {
    SETTINGS_MODE_ACTION_ADD_DEVICE,
    SETTINGS_MODE_ACTION_INSTALL_SOFT,
    SETTINGS_MODE_ACTION_SET_WIFI,
} from '@/components/consts'
import FrontLogIn from '@/components/modules/Auth/FrontLogIn'
import DevicesTopBar from '@/components/modules/Devices/DevicesTopBar'
import DevicesList from '@/components/modules/Devices/DevicesList'
import SettingsMode from '@/components/modules/SettingsMode/SettingsMode'
import DeviceWrapper from '@/components/modules/Device/DeviceWrapper'

import * as Notifications from 'expo-notifications';
import { YmlAppContext } from '@/components/context/YmlAppContext'



export default function NewAppV2()  {
    const ctx = useContext(YmlAppContext)!

    let [devices, setDevices] = useState<TDevicesList>({})
    let [wifiNets, setWifiNets] = useState<TWifiNetsList>({})
    let [currentDeviceId, setCurrentDeviceId] = useState<number | null>(null)
    let [currentDeviceType, setCurrentDeviceType] = useState<string | null>(null)
    let [currentInstalledVersion, setCurrentInstalledVersion] = useState<string | null>(null)
    //web
    let [webClientIsLogIn, setWebClientIsLogIn] = useState<boolean>(false)
    let [webMyEmail, setWebMyEmail] = useState<string | false>(false)
    let [webMyName, setWebMyName] = useState<string | false>(false)
    let [webMyAuthKey, setWebMyAuthKey] = useState<string | false>(false)
    //navigation
    let [settingAction, setSettingAction] = useState<string | null>(null)

    const onWebClientLogIn = (email: string, name: string, authKey: string) => {
        ctx.toaster.send(
            'success',
            'Вы успешно авторизовались!',
            'Обновляем информацию о Ваших устройствах ...',
        )
        setWebClientIsLogIn(true)
        setWebMyEmail(email)
        setWebMyName(name)
        setWebMyAuthKey(authKey)
        ctx.localStorage.saveAuthInfo(true, email, name, authKey)
    }

    const onWebClientLogOut = () => {
        setWebClientIsLogIn(false)
        ctx.localStorage.saveIssetAuth(false)
    }

    const afterLoadDataFromLocalStorage = async () => {
        const data: IStartLoadedFromLocalStorage|null = await ctx.localStorage.getAppInfo()
        if (data === null) {
            return
        }

        if (currentDeviceId && (!data.devices || !data.devices[currentDeviceId])) {
            setCurrentDeviceId(null)
        }

        setDevices(data.devices)
        setWifiNets(data.wifiNets)
        setWebClientIsLogIn(data.webClientIsLogIn)
        setWebMyEmail(data.webMyEmail)
        setWebMyName(data.webMyName)
        setWebMyAuthKey(data.webMyAuthKey)
    }

    const onCloseSettings = async () => {
        setSettingAction(null)
        setCurrentInstalledVersion(null)
    }

    const onSaveDeviceWifi = async (ssid: string, pass: string) => {
        const newWifiNets = { ...wifiNets }
        newWifiNets[ssid] = pass
        await ctx.localStorage.saveWifiNets(newWifiNets)
        setSettingAction(null)
        setWifiNets(newWifiNets)
    }

    const afterDeviceAuth = async (id: number, guid: string, type: string) => {
        if (!webMyEmail) {
            ctx.toaster.send('danger', 'Для добавления устройства требуется активная авторизация')
            return
        }

        const api = new WebApi(id, guid)
        const response: IApiGoodResponse | IApiBadResponse = await api.attachDevice(webMyEmail)
        if (response.ok === 0) {
            if (response.error) {
                ctx.toaster.send('danger', response.error)
            }
            return
        }

        const newDevices = {...devices}
        newDevices[id] = {
            myId: id,
            GUID: guid,
            type: type
        }
        setDevices(newDevices)
        setCurrentDeviceId(id)
        ctx.localStorage.saveDevices(newDevices)
    }

    const renderSettings = () => {
        return (
            <SettingsMode
                action={settingAction!}
                deviceId={currentDeviceId}
                deviceType={currentDeviceType!}
                nextVersion={currentInstalledVersion}
                attachedDevice={devices[currentDeviceId!] ?? null}
                wifiNets={wifiNets}
                onAuth={afterDeviceAuth}
                onCloseSettings={onCloseSettings}
                onSaveWifi={onSaveDeviceWifi}
                onReturnToDevices={returnToDevices}
            />
        )
    }

    const selectOneDevice = (deviceId: number | null, deviceType: string) => {
        let newSettingAction = null
        if (deviceId === null || !devices[deviceId]) {
            newSettingAction = SETTINGS_MODE_ACTION_ADD_DEVICE
        }

        setCurrentDeviceId(deviceId)
        setCurrentDeviceType(deviceType)
        setSettingAction(newSettingAction)
    }

    const onOpenWiFiSettings = () => {
        setSettingAction(SETTINGS_MODE_ACTION_SET_WIFI)
        setCurrentInstalledVersion(null)
    }

    const onOpenInstallSoft = (version: string) => {
        setSettingAction(SETTINGS_MODE_ACTION_INSTALL_SOFT)
        setCurrentInstalledVersion(version)
    }

    const returnToDevices = () => {
        setCurrentDeviceId(null)
        setCurrentDeviceType(null)
        setSettingAction(null)
        setCurrentInstalledVersion(null)
    }

    const renderCurrentDevice = () => {
        return (
            <DeviceWrapper
                savedDevice={devices[currentDeviceId!]}
                onBack={returnToDevices}
                onOpenWiFiSettings={onOpenWiFiSettings}
                onOpenInstallSoft={onOpenInstallSoft}
            />
        )
    }

    const renderDeviceList = () => {
        return (<>
            <DevicesTopBar
                title="Ваши устройства"
                onLogOut={onWebClientLogOut}
            />
            <DevicesList
                savedDevices={devices}
                apiAuthKey={webMyAuthKey}
                onSelectDevice={selectOneDevice}
            />
        </>)
    }

    const renderMainContent = () => {
        if (!webClientIsLogIn) {
            return (
                <FrontLogIn
                    onLogIn={onWebClientLogIn}
                />
            )
        }

        if (settingAction !== null) {
            return renderSettings()
        }

        if (currentDeviceId && devices[currentDeviceId]) {
            return renderCurrentDevice()
        }

        return renderDeviceList()
    }


    useEffect(() => {
        if (webMyAuthKey !== false) {
            const onNotyReceive = (event: Notifications.Notification) => {
                ctx.toaster.send('danger', 'Сообщение от устройства', event.toString())
                console.log('notification', event)
                //setNotification(notification);
            };
            const onResponseReceive = (response: Notifications.NotificationResponse) => {
                console.log('response', response)
            }

            ctx.notificationService.registerForPushNotificationsAsync(onNotyReceive, onResponseReceive, webMyAuthKey)
        }

    }, [webMyAuthKey])

    useEffect(() => {
        //test devices, использовать если нет возможности добавить реальные устрйоства
        // ctx.localStorage.saveDevices({491: {
        //     myId: 491,
        //     GUID: '7EF4E300-362C-4307-B302-824667EA2ED9',
        //     type: 'STEN3',
        // }, 490: {
        //     myId: 490,
        //     GUID: 'CE74BF49-8321-4991-823F-F4D6DA8AA97D',
        //     type: 'yml-tr',
        // }})

        // ctx.localStorage.clear()
        setTimeout(afterLoadDataFromLocalStorage, 300)
    }, [])



    return (
        <>
            {renderMainContent()}
            <FlashMessage position="top"/>
        </>
    )

}
