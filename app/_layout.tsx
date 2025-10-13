import { Stack } from 'expo-router';
import React, { useEffect, useState } from 'react'
import { IYmlAppContextData } from '@/components/types'
import { createAppContextData, YmlAppContext } from '@/components/context/YmlAppContext'
import { Appearance, View } from 'react-native'
import { getTheme, IAppTheme } from '@/components/theme'
import { PaperProvider, Text } from 'react-native-paper'
import FlashMessage from 'react-native-flash-message'

/**
 * Этот контекст не привязан к state Layout или любой другой компоненты, Поэтому его
 * модификация не вызывает рендеринга. Часть данных контекста не требует изменения, но есть
 * *Manager, обновления из них передаются в компоненты через
 * callbacks\events Привязка к callbacks\events происходит в нужном компоненте
 * @private
 */
let appContext: IYmlAppContextData

export default function Layout() {

    let [isLoaded, setIsLoaded] = useState<boolean>(false)

    if (!appContext) {
        createAppContextData().then((ctx: IYmlAppContextData) => {
            appContext = ctx
            setIsLoaded(true)
        })
    }

    let [colorScheme, setColorScheme] = useState(Appearance.getColorScheme())
    let [stenTheme, setStenTheme] = useState<IAppTheme>(getTheme(colorScheme))

    const updCurrentTheme = () => {
        setStenTheme(getTheme(colorScheme))
    }
    const updCurrentColorScheme = () => {
        setColorScheme(Appearance.getColorScheme())
    }

    useEffect(
        () => {
            Appearance.addChangeListener(updCurrentColorScheme)
        },
        []
    )
    useEffect(
        () => {
            updCurrentTheme()
        },
        [colorScheme]
    )

    if (!isLoaded) {
        //TODO change tpl
        return (
            <View>
                <Text variant={"displayLarge"}>Загружаем....</Text>
            </View>
        )
    }

    return (
        <PaperProvider theme={stenTheme}>
            <YmlAppContext.Provider value={appContext}>
                <Stack>
                    <Stack.Screen name="login" options={{ headerShown: false}} />
                    <Stack.Screen name="index" options={{ headerShown: false}} />
                    <Stack.Screen name="deviceList" options={{ headerShown: false}} />
                    <Stack.Screen name="device/[id]" options={{ headerShown: false}} />
                    <Stack.Screen name="settings" options={{ headerShown: false}} />
                </Stack>
            </YmlAppContext.Provider>
            <FlashMessage position="top"/>
        </PaperProvider>
    );
}
