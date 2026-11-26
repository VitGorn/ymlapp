import {
    appContext,
    YmlAppContext,
} from '@/components/context/YmlAppContext';
import { getTheme, IAppTheme } from '@/components/theme';
import {
    Montserrat_400Regular,
    Montserrat_500Medium,
    useFonts,
} from '@expo-google-fonts/montserrat';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Appearance } from 'react-native';
import FlashMessage from 'react-native-flash-message';
import { PaperProvider } from 'react-native-paper';

// Не даём SplashScreen скрыться, пока шрифты не загружены
SplashScreen.preventAutoHideAsync()

// Appearance.getColorScheme() can also return 'unspecified'/null/undefined; the theme
// only knows light and dark, so anything that isn't explicitly dark falls back to light.
const currentColorScheme = (): 'light' | 'dark' =>
    Appearance.getColorScheme() === 'dark' ? 'dark' : 'light'

export default function Layout() {

    let [colorScheme, setColorScheme] = useState<'light' | 'dark'>(currentColorScheme())
    let [stenTheme, setStenTheme] = useState<IAppTheme>(getTheme(colorScheme))

    // Загрузка шрифтов Montserrat (используются в theme.ts — fontConfig и titleText)
    const [fontsLoaded] = useFonts({
        'Montserrat-Regular': Montserrat_400Regular,
        'Montserrat-Medium': Montserrat_500Medium,
    })

    const updCurrentTheme = () => {
        setStenTheme(getTheme(colorScheme))
    }
    const updCurrentColorScheme = () => {
        setColorScheme(currentColorScheme())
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

    // Скрываем SplashScreen только после загрузки шрифтов
    useEffect(() => {
        if (fontsLoaded) {
            SplashScreen.hideAsync()
        }
    }, [fontsLoaded])

    // Пока шрифты не загрузились — ничего не рендерим (SplashScreen на экране)
    if (!fontsLoaded) {
        return null
    }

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
                    <Stack.Screen name="blelog" options={{ headerShown: false}} />
                </Stack>
            </YmlAppContext.Provider>
            <FlashMessage position="top"/>
        </PaperProvider>
    );
}
