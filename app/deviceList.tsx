import React, { useContext } from 'react'

import DevicesTopBar from '@/components/modules/Devices/DevicesTopBar'
import DevicesList from '@/components/modules/Devices/DevicesList'
import { YmlAppContext } from '@/components/context/YmlAppContext'

export default function DeviceListLayout()  {
    const ctx = useContext(YmlAppContext)!

    const selectOneDevice = (deviceId: number | null, deviceType: string) => {
        //TODO redirect
        console.log('selectOneDevice', deviceId, deviceType)
        // let newSettingAction = null
        // if (deviceId === null || !devices[deviceId]) {
        //     newSettingAction = SETTINGS_MODE_ACTION_ADD_DEVICE
        // }
        //
        // setCurrentDeviceId(deviceId)
        // setCurrentDeviceType(deviceType)
        // setSettingAction(newSettingAction)
    }

    const onWebClientLogOut = () => {
        ctx.webClientIsLogIn = false
        ctx.localStorage.saveIssetAuth(false)

        //TODO redirect to main
    }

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
