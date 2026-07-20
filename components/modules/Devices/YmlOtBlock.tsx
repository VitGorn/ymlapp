import React, { useContext }  from 'react'
import {
    Badge,
    Card,
    Text,
    useTheme,
} from 'react-native-paper'
import { View } from 'react-native'

//yml-c components
import { IClientDevice, IAttachedDevice, TCbSelectDevice } from '@/components/types'
import { IAppTheme } from '@/components/theme'
import DeviceValue50 from '@/components/modules/Devices/Elements/DeviceValue50'
import SensorHelper from '@/components/services/sensors/SensorHelper'

interface IProps {
    device: IClientDevice,
    savedDevice: IAttachedDevice | null,
    onSelectDevice: TCbSelectDevice,
}


export default function YmlOtBlock(props: IProps)  {
    const {YmlStyles, colors} = useTheme<IAppTheme>()

    const cardStyles = YmlStyles.ymlOtCard

    const onSelectDevice = () => {
        props.onSelectDevice(props.device.id, 'yml-ot')
    }

    const onlineAtAge = new Date().getTime() / 1000 - props.device.onlineAt
    const onlineStyle = onlineAtAge > 150 ? YmlStyles.onlineBadgeRed : YmlStyles.onlineBadgeGreen
    const onlineText = onlineAtAge > 150 ? '-' : '+'

    let curWaterTemp = Math.floor(Number(props.device!.params.curWaterTemp!.value)* 10) / 10

    let curAirTemp = 0
    const airSensor = SensorHelper.getSensorForRole(props.device.sensors, 'air1')
    if (airSensor !== null) {
        curAirTemp = Math.floor(Number(airSensor.value1) * 10) / 10
    }


    const getTempsItems = () => {
        if (props.device.params.currentSensor?.value === 'water') {
            return <>
                <View>
                    <Text variant="bodyLarge" style={cardStyles.subTitle}>Теплоноситель</Text>
                </View>
                <View style={YmlStyles.rowContainer}>
                    <DeviceValue50
                        name='температура'
                        value={curWaterTemp + ' °С'}
                        textStyle={cardStyles.bodyText}
                    />
                    <DeviceValue50
                        name='регулировка'
                        value={props.device.params.curControlTemp2.value + ' °С'}
                        textStyle={cardStyles.bodyText}
                    />
                </View>
                <View>
                    <Text variant="bodyLarge" style={cardStyles.subTitle}>Воздух</Text>
                </View>
                <View style={YmlStyles.rowContainer}>
                    <DeviceValue50
                        name='температура'
                        value={curAirTemp + ' °С'}
                        textStyle={cardStyles.bodyText}
                    />
                </View>
            </>
        }

        return <>
            <View>
                <Text variant="bodyLarge" style={cardStyles.subTitle}>Воздух</Text>
            </View>
            <View style={YmlStyles.rowContainer}>
                <DeviceValue50
                    name='температура'
                    value={curAirTemp + ' °С'}
                    textStyle={cardStyles.bodyText}
                />
                <DeviceValue50
                    name='регулировка'
                    value={props.device.params.curControlTemp.value + ' °С'}
                    textStyle={cardStyles.bodyText}
                />
            </View>
            <View>
                <Text variant="bodyLarge" style={cardStyles.subTitle}>Теплоноситель и ПИД-Регулятор</Text>
            </View>
            <View style={YmlStyles.rowContainer}>
                <DeviceValue50
                    name='температура'
                    value={curWaterTemp + ' °С'}
                    textStyle={cardStyles.bodyText}
                />
                <DeviceValue50
                    name='ПИД-регулятор'
                    value={props.device.params.otWaterTempByAir.value + ' °С'}
                    textStyle={cardStyles.bodyText}
                />
            </View>
        </>
    }


    const getDHWItems = () => {
        if (props.device.params.enableHotWater?.value === '1') {
            return <>
                <View>
                    <Text variant="bodyLarge" style={cardStyles.subTitle}>ГВС</Text>
                </View>
                <View style={YmlStyles.rowContainer}>
                    <DeviceValue50
                        name='температура ГВС'
                        value={props.device.params.curDHWTemperature.value + ' °С'}
                        textStyle={cardStyles.bodyText}
                    />
                    <DeviceValue50
                        name='регулировка'
                        value={props.device.params.curControlDHW.value + ' °С'}
                        textStyle={cardStyles.bodyText}
                    />
                </View>
            </>
        }
    }


    return (
        <Card
            style={cardStyles.card}
            mode="elevated"
            key={'device-' + props.device.id}
            onPress={onSelectDevice}
        >
            <Card.Title
                titleStyle={cardStyles.titleText}
                style={cardStyles.title}
                subtitleStyle={{color:colors.error, fontSize: 12}}
                titleVariant="titleLarge"
                title={props.device.nameFromUser ? props.device.nameFromUser : props.device.nameFromDeviceType}
                subtitle={props.savedDevice ? '' : 'требуется активация на данном устройстве'}
            />
            <Card.Content>
                {getTempsItems()}
                {getDHWItems()}
            </Card.Content>
            <View style={cardStyles.actions}>
                <View style={YmlStyles.rowContainer}>
                    <Text variant="bodySmall" style={cardStyles.text}>Online: </Text>
                    <Badge style={onlineStyle}>{onlineText}</Badge>
                    <Text variant="bodySmall" style={cardStyles.text}>  Отопл.: </Text>
                    <Text variant="bodySmall" style={{...cardStyles.text, fontWeight: 'bold'}}>
                        {props.device.params.enableCentralHeating.value ? 'Вкл' : 'Выкл'} </Text>
                    <Text variant="bodySmall" style={cardStyles.text}>  ГВС: </Text>
                    <Text variant="bodySmall" style={{...cardStyles.text, fontWeight: 'bold'}}>
                        {props.device.params.enableHotWater.value ? 'Вкл' : 'Выкл'} </Text>
                </View>
            </View>
        </Card>
    )
}
