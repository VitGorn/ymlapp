import { Redirect } from 'expo-router'
import React, { useContext, useEffect, useState } from 'react'
import {
    loadAppContextData,
    YmlAppContext,
} from '@/components/context/YmlAppContext'
import { View } from 'react-native'
import { ActivityIndicator, MD2Colors, Text, useTheme } from 'react-native-paper'
import { IAppTheme } from '@/components/theme'


export default function IndexLayout() {
    const ctx = useContext(YmlAppContext)
    const {YmlStyles} = useTheme<IAppTheme>()

    let [isLoaded, setIsLoaded] = useState<boolean>(ctx.isLoaded)

    useEffect(
        () => {
            if (!isLoaded) {
                loadAppContextData().then(() => {
                    setIsLoaded(true)
                })
            }
        },
        [isLoaded]
    )

    if (isLoaded) {
        return <Redirect href="/home" />
    }

    return <View style={YmlStyles.smallContainer}>
        <ActivityIndicator
            animating={true}
            color={MD2Colors.orange800}
            size={150}
            style={{}}
        />
    </View>
}
