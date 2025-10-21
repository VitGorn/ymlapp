import React, { useContext, useState } from 'react'

import { YmlAppContext } from '@/components/context/YmlAppContext'
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router'
import SettingsMode from '@/components/modules/SettingsMode/SettingsMode'
import DevicesTopBar from '@/components/modules/Devices/DevicesTopBar'
import SettingsHelper from '@/components/services/SettingsHelper'
import { SETTINGS_MODE_ACTION_ADD_DEVICE } from '@/components/consts'

type TSearchParamType = {
    id: string
    action: string
    type: string
    version: string
    ssid: string
}

export default function SettingsEditLayout()  {
    const ctx = useContext(YmlAppContext)!
    const router = useRouter()
    const localParams = useLocalSearchParams<TSearchParamType>()

    const deviceId = localParams.id ? parseInt(localParams.id) : 0
    const nextVersion = localParams.version ? localParams.version : null

    let [isConnected] = useState<boolean>(ctx.bleClient.getIsConnected())

    const closeSettings = async () => {
        await ctx.bleClient.disconnect()
        if (parseInt(localParams.id) !== 0) {
            router.navigate({
                pathname: '/device/[id]',
                params: { id: localParams.id }
            })
        } else {
            router.navigate('/deviceList')
        }
    }

    if (!isConnected) {
        return <Redirect href={{
            pathname: '/settings/[action]/[id]/connect',
            params: localParams
        }}  />
    }

    if (localParams.action !== SETTINGS_MODE_ACTION_ADD_DEVICE && !ctx.devices[parseInt(localParams.id)]) {
        ctx.toaster.send('danger', 'Устройство не найдено')
        return <Redirect href={{
            pathname: '/deviceList',
            params: localParams
        }}  />
    }

    return (
        <>
            <DevicesTopBar
                title={SettingsHelper.getActionName(localParams.action)}
                onBack={closeSettings}
            />
            <SettingsMode
                action={localParams.action}
                deviceId={deviceId}
                deviceType={localParams.type}
                oldSsid={localParams.ssid}
                nextVersion={nextVersion}
            />
        </>

    )
}
