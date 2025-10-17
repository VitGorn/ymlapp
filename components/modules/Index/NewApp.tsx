import { useContext, useEffect } from 'react'

import { YmlAppContext } from '@/components/context/YmlAppContext'
import { Redirect } from 'expo-router'

export default function NewAppV2()  {
    const ctx = useContext(YmlAppContext)!

    useEffect(() => {
        //test devices, использовать если нет возможности добавить реальные устрйоства
        // ctx.localStorage.saveDevices({491: {
        //     myId: 491,
        //     GUID: '7EF4E300-362C-4307-B302-824667EA2ED9',
        //     type: 'STEN3',
        // }, 490: {
        //     myId: 490,
        //     GUID: 'CE74BF49-8321-4991-823F-F4D6DA8AA97D',
        //     type: 'yml-tr',
        // }})

        // ctx.localStorage.clear()
    }, [])

    if (!ctx.webApi.isLogIn()) {
        return <Redirect href="/login" />
    }
    return <Redirect href="/deviceList" />
}
