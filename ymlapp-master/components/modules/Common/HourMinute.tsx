import React, { useState } from 'react'
import { Button, Text, useTheme, Icon } from 'react-native-paper'
import { View } from 'react-native'

//yml-c components
import { IAppTheme } from '@/components/theme'

interface IProps {
    max: number
    min: number
    step: number
    initialValue: number
    onChange: (num: number) => void
}

export default function HourMinute(props: IProps)  {
    const [currentValue, setCurrentValue] = useState<number>(props.initialValue)
    const {YmlStyles, colors} = useTheme<IAppTheme>()

    const formatTime = (): string => {
        let hours = Math.floor(currentValue / 60)
        let minutes = currentValue % 60
        return hours + ':' + (minutes < 10 ? '0' + minutes : minutes)
    }

    const changeValue = (val: number) => {
        let newValue = currentValue + val * props.step
        if (newValue > props.max) {
            newValue = props.max
        }
        if (newValue < props.min) {
            newValue = props.min
        }

        setCurrentValue(newValue)
        props.onChange(newValue)
    }

    return (
        <View style={{...YmlStyles.rowContainer, paddingBottom: 5}}>
            <View style={{alignItems: 'flex-start'}}>
                <Button mode="text" onPress={() => changeValue(-1)}>
                    <Icon
                        source="minus-circle"
                        color={colors.danger}
                        size={20}
                    />
                </Button>
            </View>
            <View style={{alignItems: 'flex-start', justifyContent: 'center', paddingLeft: 7, paddingRight: 7}}>
                <Text variant='titleLarge'>{formatTime()}</Text>
            </View>
            <View style={{alignItems: 'flex-start'}}>
                <Button mode="text" onPress={() => changeValue(1)}>
                    <Icon
                        source="plus-circle"
                        color={colors.success}
                        size={20}
                    />
                </Button>
            </View>
        </View>
    )
}
