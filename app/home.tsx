import React from 'react';
import {
    useTheme,
} from 'react-native-paper'
import {View} from 'react-native';

import { IAppTheme } from '@/components/theme'
import NewAppV2 from '@/components/modules/Index/NewApp'

export default function RootLayout()  {
    const {YmlStyles} = useTheme<IAppTheme>()

    return (
        <View style={YmlStyles.mainContainer}>
            <NewAppV2 />
        </View>
    )
}
