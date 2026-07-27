import React from 'react';
import {
    Button,
    List,
    Text,
    useTheme,
} from 'react-native-paper'

//yml-c components
import { IAppTheme } from '@/components/theme'
import {
    IClientDeviceSensor,
} from '@/components/types'
import {
    SENSOR_TYPE_WIRELESS_OUT_TEMP,
    SENSOR_TYPE_WIRELESS_ROOM_TEMP,
    SENSOR_TYPE_WIRELESS_WATER_TEMP,
} from '@/components/consts'
import { View } from 'react-native'
import SensorHelper from '@/components/services/sensors/SensorHelper'

interface IProps {
    sensor: IClientDeviceSensor,
    styleText: object,
    onStartAction: (num: number, action: 'change-name' | 'change-role' | 'remove') => void
}

const roleNames = SensorHelper.getYmlTrRoles()


export default function SensorRow(props: IProps)  {
    const {YmlStyles, colors} = useTheme<IAppTheme>()

    const sensorRoleName = props.sensor.role !== '' ? roleNames[props.sensor.role] ?? 'инфо-датчик' : 'инфо-датчик'
    const sensorTypeName = SensorHelper.getNameByType(props.sensor.type)
    const sensorName = (props.sensor.num + 1) + '. ' + (props.sensor.name ? props.sensor.name : sensorTypeName)

    let description = null
    let descriptionColor = colors.dangerText
    if (props.sensor.type === SENSOR_TYPE_WIRELESS_OUT_TEMP ||
        props.sensor.type === SENSOR_TYPE_WIRELESS_ROOM_TEMP ||
        props.sensor.type === SENSOR_TYPE_WIRELESS_WATER_TEMP) {
        const buttery = Number(props.sensor.buttery)
        description = 'Уровень заряда: ' + Math.ceil(buttery / 3) + '%' // `/3` = `* 100 / 300`
        if (buttery >= 280) {
            descriptionColor = colors.successText
        } else if (buttery >= 270) {
            descriptionColor = colors.warningText
        }
    }

    return (
        <>
            <List.Item
                title={sensorName}
                description={<>
                    <View><Text style={{...props.styleText, fontWeight:'bold'}}>Роль: {sensorRoleName}</Text></View>
                    {description !== null && <View><Text variant='bodyMedium' style={{color: descriptionColor}}>{description}</Text></View>}
                </>}
                descriptionNumberOfLines={description !== null ? 2 : 1}
                titleStyle={props.styleText}
                right={() => {return (
                    <Text variant={'titleMedium'} style={props.styleText}>
                        {props.sensor.value1} °С
                    </Text>
                )}}
            />
            <View>
                <Button
                    mode='elevated'
                    onPress={() => {props.onStartAction(props.sensor.num, 'change-name')}}
                    style={{...YmlStyles.infoBtn, flexGrow: 1, marginBottom: 5}}
                    contentStyle={{padding:0, margin: 0}}
                    textColor={YmlStyles.infoBtn.color}
                >
                    Изменить название
                </Button>
                <Button
                    mode='outlined'
                    onPress={() => {props.onStartAction(props.sensor.num, 'change-role')}}
                    style={{...YmlStyles.successBtn, flexGrow: 1, marginBottom: 5}}
                    textColor={YmlStyles.successBtn.color}
                >
                    Назначить роль
                </Button>
                <Button
                    mode='outlined'
                    onPress={() => {props.onStartAction(props.sensor.num, 'remove')}}
                    style={{...YmlStyles.dangerBtn, flexGrow: 1, marginBottom: 5}}
                    textColor={YmlStyles.dangerBtn.color}
                >
                    Удалить
                </Button>
            </View>
        </>
    )
}
