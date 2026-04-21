import React, { useContext } from 'react'

import { YmlAppContext } from '@/components/context/YmlAppContext'
import { useRouter, useLocalSearchParams, useNavigation } from 'expo-router'
import DeviceWrapper from '@/components/modules/Device/DeviceWrapper'
import {
    SETTINGS_MODE_ACTION_INSTALL_SOFT,
    SETTINGS_MODE_ACTION_SET_WIFI,
} from '@/components/consts'


type TSearchParamType = {
    id: string
    type: string
}

export default function DeviceLayout()  {

    const ctx = useContext(YmlAppContext)!
    const router = useRouter()
    const localParams = useLocalSearchParams<TSearchParamType>()
    const navigation = useNavigation();

    const deviceId = parseInt(localParams.id)

    const returnToDevices = () => {
        router.navigate('/deviceList')
    }

    const onOpenWiFiSettings = () => {
        console.log('onOpenWiFiSettings')
        const currentDevice = ctx.devices[deviceId] ?? null
        return router.navigate({
            pathname: '/settings/[action]/[id]/edit',
            params: {
                id: deviceId,
                action: SETTINGS_MODE_ACTION_SET_WIFI,
                type: currentDevice ? currentDevice.type : '',
                version: ''
            }
        })
    }

    const onOpenInstallSoft = (version: string) => {
        console.log('onOpenInstallSoft')
        const currentDevice = ctx.devices[deviceId] ?? null
        return router.navigate({
            pathname: '/settings/[action]/[id]/edit',
            params: {
                id: deviceId,
                action: SETTINGS_MODE_ACTION_INSTALL_SOFT,
                type: localParams ? localParams.type : currentDevice ? currentDevice.type : '',
                version: version
            }
        })
    }

    return (
        <DeviceWrapper
            savedDevice={ctx.devices[deviceId]}
            onBack={returnToDevices}
            onOpenWiFiSettings={onOpenWiFiSettings}
            onOpenInstallSoft={onOpenInstallSoft}
            isFocused={navigation.isFocused()}
        />
    )
}
