import React  from 'react'
import {
    Text,
    useTheme,
} from 'react-native-paper'

//yml-c components
import { IAppTheme } from '@/components/theme'
import { View } from 'react-native'


interface IProps {
    name: string,
    value: string,
    textStyle: any
}

export default function DeviceValue50(props: IProps)  {
    const {YmlStyles} = useTheme<IAppTheme>()

    return (
        <View style={YmlStyles.deviceValueContainer50}>
            <Text style={props.textStyle}>{props.name}:</Text>
            <Text variant="titleLarge" style={props.textStyle}>{props.value}</Text>
        </View>
    )
}
