import React, { useContext } from 'react'

import DevicesTopBar from '@/components/modules/Devices/DevicesTopBar'
import DevicesList from '@/components/modules/Devices/DevicesList'
import { YmlAppContext } from '@/components/context/YmlAppContext'
import { useRouter } from 'expo-router'

export default function DeviceListLayout()  {
    const ctx = useContext(YmlAppContext)!
    const router = useRouter()

    const onWebClientLogOut = async () => {
        ctx.webApi.saveLogOut()
        await ctx.localStorage.saveIssetAuth(false)
        await ctx.localStorage.saveAuthInfo(false, '', '', '')
        //redirect to main
        router.navigate('/')
    }

    return (<>
        <DevicesTopBar
            title="Ваши устройства"
            onLogOut={onWebClientLogOut}
        />
        <DevicesList />
    </>)
}
