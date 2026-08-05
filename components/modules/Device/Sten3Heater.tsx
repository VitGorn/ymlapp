import React, { useCallback, useContext, useState, useEffect } from 'react'
import {
    Badge,
    Button,
    Card,
    FAB,
    List,
    Portal,
    Text,
    useTheme,
} from 'react-native-paper'

import { useFocusEffect } from 'expo-router'

//yml-c components
import { IAppTheme } from '@/components/theme'
import {
    IApiBadResponse,
    IApiGoodResponse,
    IClientDevice,
    TCbVoid,
} from '@/components/types'
import BoolControlParamModal from '@/components/modules/Device/blocks/BoolControlParamModal'
import NumberControlParamModal from '@/components/modules/Device/blocks/NumberControlParamModal'
import SensorHelper from '@/components/services/sensors/SensorHelper'
import SensorsList from '@/components/modules/Sensors/SensorsList'
//import DropdownModal from '@/components/modules/Device/blocks/DropdownModal'
import { View } from 'react-native'
import { YmlAppContext } from '@/components/context/YmlAppContext'
import HourMinuteControlParamModal
    from '@/components/modules/Device/blocks/HourMinuteControlParamModal'

interface IProps {
    id: number
    guid: string
    inLoadDevice: boolean
    device: IClientDevice | null
    onNeedUpdateDevice: TCbVoid
    //onSelectSchedule: TCbVoid
    onSelectCharts: TCbVoid
    isFocused: boolean
}

export default function Sten3Heater(props: IProps)  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles, colors} = useTheme<IAppTheme>()
    const cardStyles = YmlStyles.sten3HeaterCard

    const [openedModal, setOpenedModal] = useState<string>('')
    const [openFab, setOpenFab] = useState<boolean>(false);
    const [screenFocused, setScreenFocused] = useState<boolean>(false)

    useFocusEffect(
        useCallback(() => {
            setScreenFocused(true)
            return () => {
                // экран уходит из фокуса — принудительно гасим FAB
                setScreenFocused(false)
                setOpenFab(false)
            }
        }, [])
    )

    useEffect(() => {
        if (!props.isFocused && openFab) {
            setOpenFab(false)
        }
    }, [props.isFocused])

    const onFabStateChange = (open: boolean) => {
        setOpenFab(open)
    }

    const hideModal = () => {
        setOpenedModal('')
    }

    const openModal = (name: string) => {
        setOpenedModal(name)
    }

    const statusPress = (name: string) => {
        let statusCash = parseInt(props.device?.params.status?.value as string)

        if (statusCash == 0) {
            statusCash = 1
        }/* else if (statusCash == 2) {
            statusCash = 3
        }*/
        else {
            statusCash = 0
        }
        saveNumberControlParam (name, statusCash)
    }

    const saveUseSchedule = (value: boolean) => {
        setOpenedModal('')
        ctx.toaster.send('info', 'Сохраняем...', 'Отправляем настройку на сервер')

        ctx.webApi.saveUseSchedule(props.id, props.guid, value ? '1' : '0').then(afterSaveControlParam)
    }

    const saveBoolControlParam = (param: string, value: boolean) => {
        setOpenedModal('')
        ctx.toaster.send('info', 'Сохраняем...', 'Отправляем настройку на сервер')

        ctx.webApi.saveControlParam(props.id, props.guid, param, value ? '1' : '0').then(afterSaveControlParam)
    }

    const saveStringControlParam = (param: string, value: string) => {
        setOpenedModal('')
        ctx.toaster.send('info', 'Сохраняем...', 'Отправляем настройку на сервер')

        if (param === 'currentSensor') {
            saveUseSchedule(false)
        }

        ctx.webApi.saveControlParam(props.id, props.guid, param, value).then(afterSaveControlParam)
    }

    const saveNumberControlParam = (param: string, value: number) => {
        setOpenedModal('')
        ctx.toaster.send('info', 'Сохраняем...', 'Отправляем настройку на сервер')

        ctx.webApi.saveControlParam(props.id, props.guid, param, value.toString())
                .then(afterSaveControlParam)
    }

    const afterSaveControlParam = (data: IApiGoodResponse | IApiBadResponse) => {
        if (data.ok === 0) {
            ctx.toaster.send(
                'danger',
                'Ошибка при сохранении параметра',
                data.error
                    ? data.error
                    : 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            )
            return
        }

        ctx.toaster.send(
            'success',
            'Сохранение завершено',
            'Обновляем устройство'
        )
        props.onNeedUpdateDevice()
    }

    if (!props.device) {
        return (
            <Card style={YmlStyles.card.info.body} mode="contained">
                <Card.Title
                    title="Устройство еще не загружено"
                    style={YmlStyles.card.info.title}
                    titleStyle={YmlStyles.card.info.titleText}
                />
            </Card>
        )
    }

    const onlineDate = new Date(props.device.onlineAt*1000)

    const activeTens: string[] = (props.device?.params.activeTens?.value as string).split(',')
    const waitTime = parseInt(props.device?.params.waitTime?.value as string)
    let hours = Math.floor(waitTime / 60)
    let minutes = waitTime % 60
    const waitTimeFormat = hours + ':' + (minutes < 10 ? '0' + minutes : minutes)
    const workTime = parseInt(props.device?.params.workTime?.value as string)
    hours = Math.floor(workTime / 60)
    minutes = workTime % 60
    const workTimeFormat = hours + ':' + (minutes < 10 ? '0' + minutes : minutes)
    const workTemp = parseInt(props.device?.params.workTemp?.value as string)
    const status = props.device.params.status ? props.device.params.status.value !== '0' : false

    const lastOnline = props.device.onlineAt ? onlineDate.toLocaleDateString() + '\n' +  onlineDate.toLocaleTimeString(): '---'
    const currentVersion = props.device.curSoft ? props.device.curSoft : 'не известно'

    let airTemp = 0
    const airSensor = SensorHelper.getSensorForRole(props.device.sensors, 'air1')
    if (airSensor !== null) {
        airTemp = parseInt(airSensor.value1)
    }

    return (
        <>
            <Card style={{...cardStyles.card, marginBottom: 20}} mode="elevated">
                <Card.Content>
                    <List.Section style={{marginTop:0}}>
                        <List.Subheader style={cardStyles.subHead}>Настройки</List.Subheader>
                        <List.Item
                            title="Каменка включена:"
                            titleStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => statusPress('status')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {status ? 'Да' : 'Нет'}
                                </Button>
                            ) }}
                        />
                        <List.Item
                            title="Время ожидания:"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('waitTime')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {waitTimeFormat}
                                </Button>
                            ) }}
                        />
                        <List.Item
                            title="Время работы:"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('workTime')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {workTimeFormat}
                                </Button>
                            ) }}
                        />
                        <List.Item
                            title="Контролируемая"
                            description="t°C:"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('workTemp')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {workTemp} °C
                                </Button>
                            )}}
                        />
                        {/*<List.Item*/}
                        {/*    title="Использовать"*/}
                        {/*    description="суточное расписание:"*/}
                        {/*titleStyle={cardStyles.bodyText}*/}
                        {/*descriptionStyle={cardStyles.bodyText}*/}
                        {/*    right={() => { return (*/}
                        {/*        <Button*/}
                        {/*            mode="outlined"*/}
                        {/*            onPress={() => openModal('useSchedule')}*/}
                        {/*textColor={cardStyles.text.color}*/}
                        {/*style={{borderColor: cardStyles.text.color, width: 90}}*/}
                        {/*        >*/}
                        {/*            {useSchedule ? 'Да' : 'Нет'}*/}
                        {/*        </Button>*/}
                        {/*    )}}*/}
                        {/*/>*/}

                        <List.Subheader style={cardStyles.subHead}>Текущее состояние</List.Subheader>
                        <List.Item
                            title="Температура:"
                            titleStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Text variant="bodyLarge" style={YmlStyles.sten3Text}>{airTemp} °C</Text>
                            ) }}
                        />
                        <List.Item
                            title="Включенные"
                            description="тены:"
                            titleStyle={cardStyles.bodyText}
                            right={() => {
                                return <View style={YmlStyles.isOnContainer}>
                                    <Badge style={YmlStyles[activeTens[0] === "1" ? "tenBadgeGreen" : "tenBadgeRed"]}>1</Badge>
                                    <Badge style={YmlStyles[activeTens[1] === "1" ? "tenBadgeGreen" : "tenBadgeRed"]}>2</Badge>
                                    <Badge style={YmlStyles[activeTens[2] === "1" ? "tenBadgeGreen" : "tenBadgeRed"]}>3</Badge>
                                </View>
                            }}
                        />
                        <List.Item
                            title="Последний online:"
                            titleStyle={cardStyles.bodyText}
                            right={() => {return (
                                <Text variant="bodyMedium" style={{...cardStyles.bodyText, textAlign: 'right'}}>{lastOnline}</Text>
                            )}}
                        />
                        <List.Item
                            title="Версия ПО:"
                            titleStyle={cardStyles.bodyText}
                            right={() => {return (
                                <Text variant="titleMedium" style={cardStyles.bodyText}>{currentVersion}</Text>
                            )}}
                        />
                        <SensorsList
                            id={props.id}
                            guid={props.guid}
                            device={props.device}
                            styleSubHead={cardStyles.subHead}
                            styleText={cardStyles.bodyText}
                            onNeedUpdateDevice={props.onNeedUpdateDevice}
                        />
                    </List.Section>
                </Card.Content>
            </Card>
            <Portal>
                {screenFocused && props.isFocused && (
                <FAB.Group
                    open={openFab}
                    visible={props.isFocused}
                    icon={'plus'}
                    color={colors.successText}
                    fabStyle={{backgroundColor:colors.success, borderColor: colors.successBorder,}}
                    label={"Доп. настройки"}
                    actions={[
                        {
                            icon: 'chart-box-outline',
                            label: 'История температур',
                            color: colors.successText,
                            labelTextColor: colors.successText,
                            onPress: () => props.onSelectCharts(),
                        }
                        // ,
                        // {
                        //     icon: 'calendar',
                        //     label: 'Суточное расписание',
                        //     color: colors.successText,
                        //     labelTextColor: colors.successText,
                        //     onPress: () => props.onSelectSchedule(),
                        // }
                    ]}
                    onStateChange={(state: {open: boolean}) => {onFabStateChange(state.open)}}
                    onPress={() => {
                        if (openFab) {
                            onFabStateChange(false)
                            // do something if the speed dial is open
                        }
                    }}
                />)}
                <HourMinuteControlParamModal
                    title={"Время ожидания"}
                    value={waitTime}
                    max={570}
                    min={0}
                    step={30}
                    visible={openedModal === 'waitTime'}
                    onDismiss={hideModal}
                    onSave={(value: number) => {saveNumberControlParam('waitTime', value)}}
                />
                <HourMinuteControlParamModal
                    title={"Время работы"}
                    value={workTime}
                    max={570}
                    min={0}
                    step={30}
                    visible={openedModal === 'workTime'}
                    onDismiss={hideModal}
                    onSave={(value: number) => {saveNumberControlParam('workTime', value)}}
                />
                <NumberControlParamModal
                    title={"Контролируемая температура"}
                    value={workTemp}
                    max={120}
                    min={40}
                    visible={openedModal === 'workTemp'}
                    onDismiss={hideModal}
                    onSave={(value: number) => {saveNumberControlParam('workTemp', value)}}
                />
                {/*<BoolControlParamModal*/}
                {/*    title={"Использовать суточное расписание"}*/}
                {/*    value={useSchedule}*/}
                {/*    visible={openedModal === 'useSchedule'}*/}
                {/*    onDismiss={hideModal}*/}
                {/*    onSave={(value: boolean) => {saveUseSchedule(value)}}*/}
                {/*/>*/}
            </Portal>
        </>
    )
}
