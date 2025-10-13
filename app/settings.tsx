import React, { useContext } from 'react'

import { YmlAppContext } from '@/components/context/YmlAppContext'
import { useLocalSearchParams, useRouter } from 'expo-router'
import SettingsMode from '@/components/modules/SettingsMode/SettingsMode'
import { IApiBadResponse, IApiGoodResponse } from '@/components/types'

type TSearchParamType = {
    id: string
    action: string
    type: string
    version: string
}

export default function SettingsLayout()  {
    const ctx = useContext(YmlAppContext)!
    const router = useRouter()
    const localParams = useLocalSearchParams<TSearchParamType>()

    const deviceId = localParams.id ? parseInt(localParams.id) : null
    const nextVersion = localParams.version ? localParams.version : null

    console.log('SETTINGS', localParams)

    const returnToDevices = () => {
        return router.navigate('/deviceList')
    }
    const onCloseSettings = () => {
        if (deviceId !== null) {
            return router.navigate({
                pathname: '/device/[id]',
                params: { id: deviceId }
            })
        }
        return router.navigate('/deviceList')
    }

    const onSaveDeviceWifi = async (ssid: string, pass: string) => {
        const newWifiNets = { ...ctx.wifiNets }
        newWifiNets[ssid] = pass
        await ctx.localStorage.saveWifiNets(newWifiNets)
        ctx.wifiNets = newWifiNets
        returnToDevices()
    }


    const afterDeviceAuth = async (id: number, guid: string, type: string) => {
        if (!ctx.webApi.isLogIn()) {
            ctx.toaster.send('danger', 'Для добавления устройства требуется активная авторизация')
            return
        }

        const curUser = ctx.webApi.getUser()!
        const response: IApiGoodResponse | IApiBadResponse = await ctx.webApi.attachDevice(curUser.email)
        if (response.ok === 0) {
            if (response.error) {
                ctx.toaster.send('danger', response.error)
            }
            return
        }

        const newDevices = {...ctx.devices}
        newDevices[id] = {
            myId: id,
            GUID: guid,
            type: type
        }
        ctx.devices = newDevices
        await ctx.localStorage.saveDevices(newDevices)

        return router.navigate({
            pathname: '/device/[id]',
            params: { id: id }
        })
    }

    return (
        <SettingsMode
            action={localParams.action}
            deviceId={deviceId}
            deviceType={localParams.type}
            nextVersion={nextVersion}
            onAuth={afterDeviceAuth}
            onCloseSettings={onCloseSettings}
            onSaveWifi={onSaveDeviceWifi}
            onReturnToDevices={returnToDevices}
        />
    )
}
