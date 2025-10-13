import React, { useContext } from 'react'

import DevicesTopBar from '@/components/modules/Devices/DevicesTopBar'
import DevicesList from '@/components/modules/Devices/DevicesList'
import { YmlAppContext } from '@/components/context/YmlAppContext'
import { useRouter } from 'expo-router'
import {
    SETTINGS_MODE_ACTION_ADD_DEVICE,
} from '@/components/consts'

export default function DeviceListLayout()  {
    const ctx = useContext(YmlAppContext)!
    const router = useRouter()

    const selectOneDevice = (deviceId: number, deviceType: string) => {
        console.log('selectOneDevice', deviceId, deviceType)

        if (ctx.devices[deviceId]) {
            return router.navigate({
                pathname: '/device/[id]',
                params: { id: deviceId }
            })
        }

        ctx.toaster.send(
            'danger',
            'Устройство не найдено в списке',
            'Попробуйте перезапустить приложение. Обратитесь в тех.поддержку'
        )
    }
    const startCreateDevice = (deviceType: string) => {
        console.log('startCreateDevice', deviceType)
        return router.navigate({
            pathname: '/settings',
            params: {
                id: '',
                action: SETTINGS_MODE_ACTION_ADD_DEVICE,
                type: deviceType,
                version: ''
            }
        })
    }

    const onWebClientLogOut = async () => {
        ctx.webApi.saveLogOut()
        await ctx.localStorage.saveIssetAuth(false)
        //redirect to main
        router.navigate('/')
    }

    return (<>
        <DevicesTopBar
            title="Ваши устройства"
            onLogOut={onWebClientLogOut}
        />
        <DevicesList
            savedDevices={ctx.devices}
            onSelectDevice={selectOneDevice}
            onStartCreateDevice={startCreateDevice}
        />
    </>)
}
