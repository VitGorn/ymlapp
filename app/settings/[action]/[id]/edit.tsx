import { useContext, useState } from 'react'

import { SETTINGS_MODE_ACTION_ADD_DEVICE } from '@/components/consts'
import { YmlAppContext } from '@/components/context/YmlAppContext'
import DevicesTopBar from '@/components/modules/Devices/DevicesTopBar'
import SettingsMode from '@/components/modules/SettingsMode/SettingsMode'
import SettingsHelper from '@/components/services/SettingsHelper'
import { Redirect, useLocalSearchParams } from 'expo-router'

type TSearchParamType = {
    id: string
    action: string
    type: string
    version: string
    ssid: string
}

export default function SettingsEditLayout()  {
    const ctx = useContext(YmlAppContext)!
    const localParams = useLocalSearchParams<TSearchParamType>()

    const deviceId = localParams.id ? parseInt(localParams.id) : 0
    // type теперь опциональный — для новых устройств определяется после привязки
    const deviceType = localParams.type ? localParams.type : ''
    const nextVersion = localParams.version ? localParams.version : null

    let [isConnected] = useState<boolean>(ctx.bleClient.getIsConnected())
    let [isClosed, setIsClosed] = useState<boolean>(false)

    const closeSettings = async () => {
        setIsClosed(true)
        await ctx.bleClient.disconnect()
    }

    console.log('SettingsEditLayout', isConnected, isClosed, localParams.id, localParams.type)
    if (!isConnected) {
        if (isClosed) {
            if (parseInt(localParams.id) !== 0) {
                return <Redirect href={{
                    pathname: '/device/[id]',
                    params: { id: localParams.id }
                }}  />
            } else {
                return <Redirect href='/deviceList' />
            }
        } else {
            return <Redirect href={{
                pathname: '/settings/[action]/[id]/connect',
                params: localParams
            }}  />
        }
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
                showBleLog
            />
            <SettingsMode
                action={localParams.action}
                deviceId={deviceId}
                deviceType={deviceType}
                oldSsid={localParams.ssid}
                nextVersion={nextVersion}
                onCloseSettings={closeSettings}
            />
        </>

    )
}
