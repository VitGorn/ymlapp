import React, { useContext, useEffect } from 'react'
import { Text } from 'react-native-paper'

//yml-c
import {
    SETTINGS_MODE_ACTION_ADD_DEVICE,
    SETTINGS_MODE_ACTION_INSTALL_SOFT,
    SETTINGS_MODE_ACTION_SET_WIFI,
} from '@/components/consts'
import {
    IApiBadResponse,
    IApiGoodResponse, TCbVoid,
} from '@/components/types'
import BleWifiForm from '@/components/modules/SettingsMode/BleWifiForm'
import UpdateSoftPage from '@/components/modules/SettingsMode/UpdateSoftPage'

import { YmlAppContext } from '@/components/context/YmlAppContext'

import { useRouter } from 'expo-router'

interface IProps {
    action: string
    deviceId: number
    deviceType: string
    nextVersion: string | null
    oldSsid: string
    onCloseSettings: TCbVoid
}

export default function SettingsMode(props: IProps)  {
    console.log('SettingsMode')
    const ctx = useContext(YmlAppContext)!
    const router = useRouter()

    const addNewDevice = async (id: number, guid: string, type: string) => {
        if (!ctx.webApi.isLogIn()) {
            ctx.toaster.send('danger', 'Для добавления устройства требуется активная авторизация')
            return
        }

        const curUser = ctx.webApi.getUser()!
        const response: IApiGoodResponse | IApiBadResponse =
            await ctx.webApi.attachDevice(id, guid, curUser.email)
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
    }

    const addOrAttachDevice = async function() {
        const connectedDevice = ctx.bleClient.getConnectedDevice()

        console.log('props', props)
        if (props.deviceId !== 0) {
            await ctx.bleClient.disconnect()
            await addNewDevice(connectedDevice.id, connectedDevice.guid, props.deviceType)
            props.onCloseSettings()
            // router.navigate({
            //     pathname: '/device/[id]',
            //     params: { id: connectedDevice.id }
            // })
        } else {
            await addNewDevice(connectedDevice.id, connectedDevice.guid, props.deviceType)
            router.navigate({
                pathname: '/settings/[action]/[id]/edit',
                params: {
                    id: connectedDevice.id,
                    action: SETTINGS_MODE_ACTION_SET_WIFI,
                    type: props.deviceType,
                    version: props.nextVersion,
                    ssid: connectedDevice.ssid,
                }
            })
        }
    }

    useEffect(() => {
        if (props.action === SETTINGS_MODE_ACTION_ADD_DEVICE) {
            addOrAttachDevice()
        }
    }, []);

    if (props.action === SETTINGS_MODE_ACTION_ADD_DEVICE) {
        return null
    }

    if (props.action === SETTINGS_MODE_ACTION_SET_WIFI) {
        return (
            <BleWifiForm
                wifiNets={ctx.wifiNets}
                oldSsid={props.oldSsid}
            />
        )
    }

    if (props.action === SETTINGS_MODE_ACTION_INSTALL_SOFT) {
        if (props.nextVersion === null) {
            return
        }
        return (
            <UpdateSoftPage
                deviceId={props.deviceId}
                deviceType={props.deviceType}
                nextVersion={props.nextVersion}
                onCloseSettings={props.onCloseSettings}
            />
        )
    }

    return (
        <Text>неизвестный тип настройки</Text>
    )
}
