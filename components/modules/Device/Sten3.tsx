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
import DropdownModal from '@/components/modules/Device/blocks/DropdownModal'
import { View } from 'react-native'
import { YmlAppContext } from '@/components/context/YmlAppContext'

interface IProps {
    id: number
    guid: string
    inLoadDevice: boolean
    device: IClientDevice | null
    onNeedUpdateDevice: TCbVoid
    onSelectSchedule: TCbVoid
    onSelectCharts: TCbVoid
    isFocused: boolean
}

const sten3SensorTypes: { value: "air" | "water", name: string }[] = [
    {value: 'water', name: 'Вода'},
    {value: 'air', name: 'Воздух'},
]

export default function Sten3(props: IProps)  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles, colors} = useTheme<IAppTheme>()
    const cardStyles = YmlStyles.sten3Card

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

    const activeTens: string[] = (props.device.params.activeTens?.value as string).split(',')
    const currentSensor = props.device.params.currentSensor?.value as "air" | "water"
    const hysteresis = parseInt(props.device.params.hysteresis?.value as string)
    const power = parseInt(props.device.params.power!.value as string)
    const waterCtrlTemp = parseInt(props.device.params.waterCtrlTemp?.value as string)
    const airCtrlTemp = parseInt(props.device.params.airCtrlTemp?.value as string)
    const isOn = props.device.params.isOn ? props.device.params.isOn.value === '1' : false

    const lastOnline = props.device.onlineAt ? onlineDate.toLocaleDateString() + '\n' +  onlineDate.toLocaleTimeString(): '---'
    const currentVersion = props.device.curSoft ? props.device.curSoft : 'не известно'
    // const useSchedule = props.device.existSchedule

    let waterTemp = 0
    const waterSensor = SensorHelper.getSensorForRole(props.device.sensors, 'water1')
    if (waterSensor !== null) {
        waterTemp = parseInt(waterSensor.value1)
    }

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
                            title="Источник управления:"
                            description="(по какой температуре управлять котлом)"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('currentSensor')}
                                    compact={true}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {currentSensor === "water" ? 'Вода' : 'Воздух'}
                                </Button>
                            ) }}
                        />
                        <List.Item
                            title="Котел включен:"
                            titleStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('isOn')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {isOn ? 'Да' : 'Нет'}
                                </Button>
                            ) }}
                        />
                        {currentSensor === "water" && <List.Item
                            title="Контролируемая"
                            description="t°C(вода):"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('waterCtrlTemp')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {waterCtrlTemp} °C
                                </Button>
                            )}}
                        />}
                        {currentSensor === "air" && <List.Item
                            title="Контролируемая"
                            description="t°C(воздух):"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('airCtrlTemp')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {airCtrlTemp} °C
                                </Button>
                            )}}
                        />}
                        <List.Item
                            title="Гистерезис:"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('hysteresis')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {hysteresis} °C
                                </Button>
                            ) }}
                        />
                        <List.Item
                            title="Мощность:"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('power')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {power} °C
                                </Button>
                            ) }}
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
                            title="Температура воздуха:"
                            titleStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Text variant="bodyLarge" style={YmlStyles.sten3Text}>{airTemp} °C</Text>
                            ) }}
                        />
                        <List.Item
                            title="Температура"
                            description="теплоносителя:"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Text variant="bodyLarge" style={YmlStyles.sten3Text}>{waterTemp} °C</Text>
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
                <DropdownModal
                    visible={openedModal === 'currentSensor'}
                    onDismiss={hideModal}
                    title={"Выбор источника управления"}
                    value={currentSensor}
                    values={sten3SensorTypes}
                    onSave={(sensor: "air" | "water") => {saveStringControlParam('currentSensor', sensor)}}
                />
                <BoolControlParamModal
                    title={"Котел включен"}
                    value={isOn}
                    visible={openedModal === 'isOn'}
                    onDismiss={hideModal}
                    onSave={(value: boolean) => {saveBoolControlParam('isOn', value)}}
                />
                <NumberControlParamModal
                    title={"Контролируемая температура(воздух)"}
                    value={airCtrlTemp}
                    max={40}
                    min={5}
                    visible={openedModal === 'airCtrlTemp'}
                    onDismiss={hideModal}
                    onSave={(value: number) => {saveNumberControlParam('airCtrlTemp', value)}}
                />
                <NumberControlParamModal
                    title={"Контролируемая температура(вода)"}
                    value={waterCtrlTemp}
                    max={90}
                    min={5}
                    visible={openedModal === 'waterCtrlTemp'}
                    onDismiss={hideModal}
                    onSave={(value: number) => {saveNumberControlParam('waterCtrlTemp', value)}}
                />
                {/*<BoolControlParamModal*/}
                {/*    title={"Использовать суточное расписание"}*/}
                {/*    value={useSchedule}*/}
                {/*    visible={openedModal === 'useSchedule'}*/}
                {/*    onDismiss={hideModal}*/}
                {/*    onSave={(value: boolean) => {saveUseSchedule(value)}}*/}
                {/*/>*/}
                <NumberControlParamModal
                    title={"Гистерезис"}
                    value={hysteresis}
                    max={9}
                    min={1}
                    visible={openedModal === 'hysteresis'}
                    onDismiss={hideModal}
                    onSave={(value: number) => {saveNumberControlParam('hysteresis', value)}}
                />
                <NumberControlParamModal
                    title={"Мощность"}
                    value={power}
                    max={3}
                    min={1}
                    visible={openedModal === 'power'}
                    onDismiss={hideModal}
                    onSave={(value: number) => {saveNumberControlParam('power', value)}}
                />

            </Portal>
        </>
    )
}
