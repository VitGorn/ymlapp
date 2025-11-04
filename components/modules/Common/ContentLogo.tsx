import React from 'react'
import { useTheme } from 'react-native-paper'
import { Image, View, Appearance } from 'react-native'

//yml-c components
import { IAppTheme } from '@/components/theme'

export default function ContentLogo()  {
    const {YmlStyles} = useTheme<IAppTheme>()

    let colorScheme = Appearance.getColorScheme()

    let icon

    if (colorScheme == 'dark') {
        icon  = require('../../../assets/images/icon_dark.png')
    } else {
        icon  = require('../../../assets/images/icon.png')
    }

    return (
        <View style={YmlStyles.contentLogoWrap}>
            <Image
                style={YmlStyles.contentLogoImg}
                source={icon}
            />
        </View>
    )
}
