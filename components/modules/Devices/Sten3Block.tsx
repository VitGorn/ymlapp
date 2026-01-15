import React  from 'react'
import {
    Badge,
    Card,
    Text,
    useTheme,
} from 'react-native-paper'
import { View, Platform } from 'react-native'

//yml-c components
import { IClientDevice, IAttachedDevice, TCbSelectDevice } from '@/components/types'
import { IAppTheme } from '@/components/theme'
import DeviceValue50 from '@/components/modules/Devices/Elements/DeviceValue50'
import SensorHelper from '@/components/services/sensors/SensorHelper'

const isWeb = Platform.OS === 'web'


interface IProps {
    device: IClientDevice,
    savedDevice: IAttachedDevice | null,
    onSelectDevice: TCbSelectDevice,
}

export default function Sten3Block(props: IProps)  {
    const {YmlStyles, colors} = useTheme<IAppTheme>()

    const cardStyles = YmlStyles.sten3Card

    const onSelectDevice = () => {
        props.onSelectDevice(props.device.id, 'STEN3')
    }

    const onlineAtAge = new Date().getTime() / 1000 - props.device.onlineAt
    const onlineStyle = onlineAtAge > 150 ? YmlStyles.onlineBadgeRed : YmlStyles.onlineBadgeGreen
    const onlineText = onlineAtAge > 150 ? '-' : '+'

    const activeTens: string[] = (props.device?.params.activeTens?.value as string).split(',')

    let curWaterTemp = 0
    const waterSensor = SensorHelper.getSensorForRole(props.device.sensors, 'water1')
    if (waterSensor !== null) {
        curWaterTemp = parseInt(waterSensor.value1)
    }

    let curAirTemp = 0
    const airSensor = SensorHelper.getSensorForRole(props.device.sensors, 'air1')
    if (airSensor !== null) {
        curAirTemp = parseInt(airSensor.value1)
    }

    const getTensState = () => {
        return <View style={YmlStyles.deviceValueContainer50}>
            <View style={{alignItems: 'flex-start', justifyContent: 'center'}}>
                <Text
                    variant="titleLarge"
                    style={{...cardStyles.bodyText, marginBottom: 10}}>
                    ТЭНы:
                </Text>
            </View>
            <View style={YmlStyles.isOnContainer}>
                <Badge style={YmlStyles[activeTens[0] === "1" ? "tenBadgeGreen" : "tenBadgeRed"]}>1</Badge>
                <Badge style={YmlStyles[activeTens[1] === "1" ? "tenBadgeGreen" : "tenBadgeRed"]}>2</Badge>
                <Badge style={YmlStyles[activeTens[2] === "1" ? "tenBadgeGreen" : "tenBadgeRed"]}>3</Badge>
            </View>
        </View>
    }

    const getTempsItems = () => {
        if (props.device.params.currentSensor.value === 'water') {
            return <>
                <View>
                    <Text
                        variant="bodySmall"
                        style={cardStyles.subTitle}>
                        Теплоноситель
                    </Text>
                </View>
                <View style={YmlStyles.rowContainer}>
                    <DeviceValue50
                        name='температура'
                        value={curWaterTemp + ' °С'}
                        textStyle={cardStyles.bodyText}
                    />
                    <DeviceValue50
                        name='регулировка'
                        value={props.device.params.waterCtrlTemp.value + ' °С'}
                        textStyle={cardStyles.bodyText}
                    />
                </View>
                <View style={YmlStyles.rowContainer}>
                    <View style={YmlStyles.deviceValueContainer50}>
                        <View style={{alignItems: 'flex-start', justifyContent: 'center'}}>
                            <Text style={cardStyles.bodyText}>Температура воздуха:</Text>
                            <Text variant="titleLarge" style={cardStyles.bodyText}>{curAirTemp + ' °С'}</Text>
                        </View>
                    </View>
                    {getTensState()}
                </View>
            </>
        }

        return <>
            <View>
                <Text
                    variant="bodySmall"
                    style={cardStyles.subTitle}>
                    Воздух
                </Text>
            </View>
            <View style={YmlStyles.rowContainer}>
                <DeviceValue50
                    name='температура'
                    value={curAirTemp + ' °С'}
                    textStyle={cardStyles.bodyText}
                />
                <DeviceValue50
                    name='регулировка'
                    value={props.device.params.airCtrlTemp.value + ' °С'}
                    textStyle={cardStyles.bodyText}
                />
            </View>
            <View style={YmlStyles.rowContainer}>
                <View style={YmlStyles.deviceValueContainer50}>
                    <View style={{alignItems: 'flex-start', justifyContent: 'center'}}>
                        <Text style={cardStyles.bodyText}>Температура теплоносителя:</Text>
                        <Text variant="titleLarge" style={cardStyles.bodyText}>{curWaterTemp + ' °С'}</Text>
                    </View>
                </View>
                {getTensState()}
            </View>
        </>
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
                subtitle={isWeb ? '' : (props.savedDevice ? '' : 'требуется активация на данном устройстве')}
            />
            <Card.Content style={cardStyles.content}>
                {getTempsItems()}
            </Card.Content>
            <View style={cardStyles.actions}>
                <View style={YmlStyles.rowContainer}>
                    <Text variant="bodySmall" style={cardStyles.text}>Online: </Text>
                    <Badge style={onlineStyle}>{onlineText}</Badge>
                    <Text variant="bodySmall" style={cardStyles.text}>Котел: </Text>
                    <Text variant="bodySmall" style={{...cardStyles.text, fontWeight: 'bold'}}>
                        {props.device.params.isOn.value === '1' ? 'Вкл' : 'Выкл'} </Text>
                </View>
            </View>
        </Card>
    )
}
