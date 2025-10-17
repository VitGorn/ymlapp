import { Stack } from 'expo-router';
import React, { useEffect, useState } from 'react'
import {
    appContext,
    YmlAppContext,
} from '@/components/context/YmlAppContext'
import { Appearance } from 'react-native'
import { getTheme, IAppTheme } from '@/components/theme'
import { PaperProvider } from 'react-native-paper'
import FlashMessage from 'react-native-flash-message'



export default function Layout() {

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


    console.log('111')
    return (
        <PaperProvider theme={stenTheme}>
            <YmlAppContext.Provider value={appContext}>
                <Stack>
                    <Stack.Screen name="index" options={{ headerShown: false}} />
                    <Stack.Screen name="login" options={{ headerShown: false}} />
                    <Stack.Screen name="home" options={{ headerShown: false}} />
                    <Stack.Screen name="deviceList" options={{ headerShown: false}} />
                    <Stack.Screen name="device/[id]" options={{ headerShown: false}} />
                    <Stack.Screen name="settings/[action]/[id]/edit" options={{ headerShown: false}} />
                    <Stack.Screen name="settings/[action]/[id]/connect" options={{ headerShown: false}} />
                </Stack>
            </YmlAppContext.Provider>
            <FlashMessage position="top"/>
        </PaperProvider>
    );
}
