import { View } from 'react-native'
import {
    Badge,
    Card,
    Text,
    useTheme,
} from 'react-native-paper'

//yml-c components
import DeviceValue50 from '@/components/modules/Devices/Elements/DeviceValue50'
import SensorHelper from '@/components/services/sensors/SensorHelper'
import { IAppTheme } from '@/components/theme'
import { IAttachedDevice, IClientDevice, TCbSelectDevice } from '@/components/types'

interface IProps {
    device: IClientDevice,
    savedDevice: IAttachedDevice | null,
    onSelectDevice: TCbSelectDevice,
}


export default function YmlTrCBlock(props: IProps)  {
    const {YmlStyles, colors} = useTheme<IAppTheme>()

    const cardStyles = YmlStyles.ymlTrCard2

    const onSelectDevice = () => {
        props.onSelectDevice(props.device.id, 'yml-tr-c')
    }
    /*const ctx = useContext(YmlAppContext)!\
    if () {
    const newDevices = {...ctx.devices}
    newDevices[props.device.id] = {
        myId: props.device.id,
        GUID: props.device.guid,
        type: props.device.deviceCode
    }
    ctx.devices = newDevices
    await ctx.localStorage.saveDevices(newDevices)
    }
    console.log('props.device',props.device.deviceCode)*/
    const onlineAtAge = new Date().getTime() / 1000 - props.device.onlineAt
    const onlineStyle = onlineAtAge > 150 ? YmlStyles.onlineBadgeRed : YmlStyles.onlineBadgeGreen
    const onlineText = onlineAtAge > 150 ? '-' : '+'

    let curWaterTemp = 0
    const waterSensor = SensorHelper.getSensorForRole(props.device.sensors, 'water1')
    if (waterSensor !== null) {
        curWaterTemp = Math.floor(Number(waterSensor.value1) * 10) / 10
    }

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
                <Text variant="bodyLarge" style={cardStyles.subTitle}>Теплоноситель</Text>
            </View>
            <View style={YmlStyles.rowContainer}>
                <DeviceValue50
                    name='температура'
                    value={curWaterTemp + ' °С'}
                    textStyle={cardStyles.bodyText}
                />
            </View>
        </>
    }

    // Исправлено: было truthy-сравнение (строка '0' всегда true).
    // Теперь строгое сравнение: '1' = Вкл, остальное = Выкл.
    const boilerContactOn = props.device.params.boilerContactOn.value === '1'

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
            </Card.Content>
            <View style={cardStyles.actions}>
                <View style={YmlStyles.rowContainer}>
                    <Text variant="bodySmall" style={cardStyles.text}>Online: </Text>
                    <Badge style={onlineStyle}>{onlineText}</Badge>
                    <Text variant="bodySmall" style={cardStyles.text}>Нагрев: </Text>
                    <Text variant="bodySmall" style={{...cardStyles.text, fontWeight: 'bold'}}>
                        {boilerContactOn ? 'Вкл' : 'Выкл'} </Text>
                </View>
            </View>
        </Card>
    )
}
