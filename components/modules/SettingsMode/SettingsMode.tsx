import { useContext, useEffect } from 'react'
import { Text } from 'react-native-paper'

//yml-c
import {
    SETTINGS_MODE_ACTION_ADD_DEVICE,
    SETTINGS_MODE_ACTION_INSTALL_SOFT,
    SETTINGS_MODE_ACTION_SET_WIFI,
} from '@/components/consts'
import BleWifiForm from '@/components/modules/SettingsMode/BleWifiForm'
import UpdateSoftPage from '@/components/modules/SettingsMode/UpdateSoftPage'
import {
    IApiBadResponse,
    IApiClientDeviceResponse,
    IApiGoodResponse,
    TCbVoid,
    TDeviceType,
} from '@/components/types'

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

    /**
     * Получение типа устройства с сервера после привязки.
     * Базовый путь: вызов loadClientDevice → data.device.deviceCode.
     * Опционально: если в ответе attach пришёл deviceCode — использовать его (не реализовано, т.к. API не возвращает).
     */
    const getDeviceTypeFromServer = async (id: number, guid: string): Promise<string | null> => {
        const response: IApiClientDeviceResponse | IApiBadResponse =
            await ctx.webApi.loadClientDevice(id, guid)

        if (response.ok === 0) {
            console.log('getDeviceTypeFromServer error', response.error)
            return null
        }

        const deviceCode = response.device.deviceCode
        // Валидация по TDeviceType
        const validTypes: TDeviceType[] = ['yml-tr', 'yml-tr-c', 'yml-uh', 'yml-ot', 'pwt-sf', 'pwt-swf', 'STEN3', 'STEN3Heater']
        if (validTypes.includes(deviceCode)) {
            return deviceCode
        }

        console.log('getDeviceTypeFromServer: invalid deviceCode', deviceCode)
        return null
    }

    const addNewDevice = async (id: number, guid: string) => {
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

        // Получаем тип устройства с сервера после привязки
        const deviceType = await getDeviceTypeFromServer(id, guid)

        if (!deviceType) {
            ctx.toaster.send(
                'warning',
                'Тип устройства не определён',
                'Устройство привязано, но тип не определён. Попробуйте обновить список устройств.'
            )
            // Устройство уже привязано, но тип неизвестен — не сохраняем выдуманный тип
            // Пользователь увидит устройство в списке после обновления
            props.onCloseSettings()
            return
        }

        const newDevices = {...ctx.devices}
        newDevices[id] = {
            myId: id,
            GUID: guid,
            type: deviceType
        }
        ctx.devices = newDevices
        await ctx.localStorage.saveDevices(newDevices)

        // Переход к настройке Wi-Fi с полученным типом
        router.navigate({
            pathname: '/settings/[action]/[id]/edit',
            params: {
                id: id,
                action: SETTINGS_MODE_ACTION_SET_WIFI,
                type: deviceType,
                version: props.nextVersion,
                ssid: ctx.bleClient.getConnectedDevice().ssid,
            }
        })
    }

    const addOrAttachDevice = async function() {
        const connectedDevice = ctx.bleClient.getConnectedDevice()

        console.log('props', props)
        if (props.deviceId !== 0) {
            // Повторная активация из списка — тип уже известен из props.deviceType
            await ctx.bleClient.disconnect()

            // Сохраняем устройство с существующим типом
            const newDevices = {...ctx.devices}
            newDevices[connectedDevice.id] = {
                myId: connectedDevice.id,
                GUID: connectedDevice.guid,
                type: props.deviceType
            }
            ctx.devices = newDevices
            await ctx.localStorage.saveDevices(newDevices)

            props.onCloseSettings()
        } else {
            // Новое устройство — получаем тип с сервера
            await addNewDevice(connectedDevice.id, connectedDevice.guid)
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
