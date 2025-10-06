import React, {useEffect, useState} from 'react';
import {
    PaperProvider,
} from 'react-native-paper';
import {Appearance, View} from 'react-native';

import { getTheme, IAppTheme } from '@/components/theme'
import NewApp from '@/components/modules/Index/NewApp'

export default function RootLayout()  {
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

    return (
        <PaperProvider theme={stenTheme}>
                <View style={stenTheme.YmlStyles.mainContainer}>
                    <NewApp />
                </View>
        </PaperProvider>
    )
}
