import React from 'react'
import { useTheme } from 'react-native-paper'
import { Image, View } from 'react-native'

//yml-c components
import { IAppTheme } from '@/components/theme'

export default function ContentLogo()  {
    const {YmlStyles} = useTheme<IAppTheme>()


    return (
        <View style={YmlStyles.contentLogoWrap}>
            <Image
                style={YmlStyles.contentLogoImg}
                source={require('../../../assets/images/icon.png')}
            />
        </View>
    )
}
