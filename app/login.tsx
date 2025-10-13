import React, { useContext } from 'react'

import { YmlAppContext } from '@/components/context/YmlAppContext'
import { useRouter } from 'expo-router'
import FrontLogIn from '@/components/modules/Auth/FrontLogIn'

export default function DeviceListLayout()  {
    const ctx = useContext(YmlAppContext)!
    const router = useRouter()

    console.log('login page')
    const onWebClientLogIn = async (email: string, name: string, authKey: string) => {
        console.log('onWebClientLogIn')
        ctx.toaster.send(
            'success',
            'Вы успешно авторизовались!',
            'Обновляем информацию о Ваших устройствах ...',
        )

        ctx.webApi.saveLogIn(email, name, authKey)
        await ctx.localStorage.saveAuthInfo(true, email, name, authKey)
        router.navigate('/')
    }

    return (
        <FrontLogIn
            onLogIn={onWebClientLogIn}
        />
    )
}
