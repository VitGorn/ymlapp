import React, { useContext, useEffect, useState } from 'react'

import { YmlAppContext } from '@/components/context/YmlAppContext'
import { useLocalSearchParams, useRouter } from 'expo-router'
import NeedEnterToSettings from '@/components/modules/SettingsMode/NeedEnterToSettings'
import DevicesTopBar from '@/components/modules/Devices/DevicesTopBar'
import SettingsHelper from '@/components/services/SettingsHelper'
import {
    YC_BLE_EVENT_CHANGE_AUTH,
    YC_BLE_EVENT_FIND_DEVICE,
    YcBleDataChangeAuth,
} from '@/components/services/bluetooth/YcBleEventEmitter'
import { SETTINGS_MODE_ACTION_ADD_DEVICE } from '@/components/consts'
import { ScrollView } from 'react-native'
import { useTheme } from 'react-native-paper'
import { IAppTheme } from '@/components/theme'

type TSearchParamType = {
    id: string
    action: string
    type: string
    version: string
}

export default function SettingsConnectLayout()  {
    const ctx = useContext(YmlAppContext)!
    const {colors} = useTheme<IAppTheme>()

    const router = useRouter()
    const localParams = useLocalSearchParams<TSearchParamType>()
    const deviceId = parseInt(localParams.id)

    let [isInAuth, setIsInAuth] = useState<boolean>(false)

    const onBleDeviceAuth = async (data: YcBleDataChangeAuth) => {
        setIsInAuth(false)
        if (localParams.action === SETTINGS_MODE_ACTION_ADD_DEVICE &&
            deviceId !== 0 &&
            deviceId !== data.id
        ) {
            ctx.toaster.send(
                'danger',
                'Вы подключились не к тому устройству',
                'Убедитесь что настройки открыты в нужном устройстве',
            )
            await ctx.bleClient.disconnect()
            return router.navigate('/deviceList')
        }

        router.navigate({
            pathname: '/settings/[action]/[id]/edit',
            params: localParams
        })
    }

    const closeSettings = async () => {
        await ctx.bleClient.disconnect()
        if (localParams.id && ctx.devices[parseInt(localParams.id)]) {
            return router.navigate({
                pathname: '/device/[id]',
                params: { id: localParams.id }
            })
        }
        return router.navigate('/deviceList')
    }

    useEffect(() => {
        ctx.bleClient.emitter.addListener(YC_BLE_EVENT_CHANGE_AUTH, onBleDeviceAuth)
        ctx.bleClient.emitter.addListener(YC_BLE_EVENT_FIND_DEVICE,  () => {
            ctx.toaster.send(
                'success',
                'Устройство найдено',
                'Устанавливаем соединение',
            )
            setIsInAuth(true)
        })
        return () => {
            ctx.bleClient.emitter.removeAllListeners(YC_BLE_EVENT_FIND_DEVICE)
            ctx.bleClient.emitter.removeAllListeners(YC_BLE_EVENT_CHANGE_AUTH)
        }
    }, [])

    return (
        <ScrollView style={{backgroundColor:colors.mainBackground}}>
            <DevicesTopBar
                title={SettingsHelper.getActionName(localParams.action)}
                onBack={closeSettings}
                showBleLog
            />
            <NeedEnterToSettings
                action={localParams.action}
                isInAuth={isInAuth}
            />
        </ScrollView>
    )
}
