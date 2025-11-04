import React  from 'react'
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

export default function Sten3HeaterBlock(props: IProps)  {
    const {YmlStyles, colors} = useTheme<IAppTheme>()

    const cardStyles = YmlStyles.sten3HeaterCard

    const onSelectDevice = () => {
        props.onSelectDevice(props.device.id, 'STEN3Heater')
    }

    const onlineAtAge = new Date().getTime() / 1000 - props.device.onlineAt
    const onlineStyle = onlineAtAge > 150 ? YmlStyles.onlineBadgeRed : YmlStyles.onlineBadgeGreen
    const onlineText = onlineAtAge > 150 ? '-' : '+'

    const activeTens: string[] = (props.device?.params.activeTens?.value as string).split(',')
    let currentWaitTime = parseInt(props.device?.params.currentWaitTime?.value as string) / 60
    let hours = Math.floor(currentWaitTime / 60)
    let minutes = Math.floor(currentWaitTime % 60)
    const currentWaitTimeFormat = hours + ':' + (minutes < 10 ? '0' + minutes : minutes)
    let currentWorkTime = parseInt(props.device?.params.currentWorkTime?.value as string) / 60
    hours = Math.floor(currentWorkTime / 60)
    minutes = Math.floor(currentWorkTime % 60)
    const currentWorkTimeFormat = hours + ':' + (minutes < 10 ? '0' + minutes : minutes)
    const status = parseInt(props.device?.params.status?.value as string)
    let statusLabel
    let statusValue
    if (status == 2) {
        statusLabel = 'время ожидания'
        statusValue = currentWaitTimeFormat
    } else if (status == 3) {
        statusLabel = 'время работы'
        statusValue = currentWorkTimeFormat
    } else {
        statusLabel = ''
        statusValue = ''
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
                    value={props.device.params.workTemp.value + ' °С'}
                    textStyle={cardStyles.bodyText}
                />
            </View>
            <View style={YmlStyles.rowContainer}>
                {getTensState()}
                <DeviceValue50
                    name={statusLabel}
                    value={statusValue}
                    textStyle={cardStyles.bodyText}
                />
            </View>
        </>
    }
    //currentWorkTime currentWaitTime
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
            <Card.Content style={cardStyles.content}>
                {getTempsItems()}
            </Card.Content>
            <View style={cardStyles.actions}>
                <View style={YmlStyles.rowContainer}>
                    <Text variant="bodySmall" style={cardStyles.text}>Online: </Text>
                    <Badge style={onlineStyle}>{onlineText}</Badge>
                    <Text variant="bodySmall" style={cardStyles.text}>Каменка: </Text>
                    <Text variant="bodySmall" style={{...cardStyles.text, fontWeight: 'bold'}}>
                        {props.device.params.status.value === '1' ? 'Вкл' : 'Выкл'} </Text>
                </View>
            </View>
        </Card>
    )
}
