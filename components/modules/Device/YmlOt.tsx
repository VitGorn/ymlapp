import { useCallback, useContext, useEffect, useState } from 'react'
import {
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
import { YmlAppContext } from '@/components/context/YmlAppContext'
import BoolControlParamModal from '@/components/modules/Device/blocks/BoolControlParamModal'
import DropdownModal from '@/components/modules/Device/blocks/DropdownModal'
import NumberControlParamModal from '@/components/modules/Device/blocks/NumberControlParamModal'
import SensorsList from '@/components/modules/Sensors/SensorsList'
import SensorHelper from '@/components/services/sensors/SensorHelper'
import { IAppTheme } from '@/components/theme'
import {
    IApiBadResponse,
    IApiGoodResponse,
    IClientDevice,
    TCbVoid,
} from '@/components/types'

const ytrSensorTypes: { value: "air" | "water", name: string }[] = [
    {value: 'water', name: 'Вода'},
    {value: 'air', name: 'Воздух'},
]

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

export default function YmlOt(props: IProps)  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles, colors} = useTheme<IAppTheme>()
    const cardStyles = YmlStyles.ymlOtCard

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

    const saveNumberControlParam = (param: string, value: number) => {
        setOpenedModal('')
        ctx.toaster.send('info', 'Сохраняем...', 'Отправляем настройку на сервер')

        ctx.webApi.saveControlParam(props.id, props.guid, param, value.toString())
                .then(afterSaveControlParam)
    }

    const saveStringControlParam = (param: string, value: string) => {
        setOpenedModal('')
        ctx.toaster.send('info', 'Сохраняем...', 'Отправляем настройку на сервер')

        if (param === 'currentSensor') {
            saveUseSchedule(false)
        }

        ctx.webApi.saveControlParam(props.id, props.guid, param, value).then(afterSaveControlParam)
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

    const currentSensor = props.device!.params.currentSensor?.value as "air" | "water"
    const curControlTemp = Math.floor(Number(props.device!.params.curControlTemp!.value)* 10) / 10
    const curControlTemp2 = Math.floor(Number(props.device!.params.curControlTemp2!.value) * 10) / 10
    const curControlDHW = Math.floor(Number(props.device!.params.curControlDHW!.value) * 10) / 10
    const minWater = Math.floor(Number(props.device!.params.minWater?.value) * 10) / 10
    const maxWater = Math.floor(Number(props.device!.params.maxWater?.value) * 10) / 10
    const hysteresis = Math.floor(Number(props.device!.params.hysteresis?.value) * 10) / 10
    const enableCentralHeating = props.device!.params.enableCentralHeating.value === '1'
    const enableHotWater = props.device!.params.enableHotWater.value === '1'
    const errors = Number(props.device!.params.errors?.value)
    const manualOff = props.device!.params.manualOff.value === '1'
    const tempNoty = props.device.tempNoty

    const useSchedule = props.device.existSchedule

    const lastOnline = props.device.onlineAt ? onlineDate.toLocaleDateString() + '\n' +  onlineDate.toLocaleTimeString(): '---'
    const currentVersion = props.device.curSoft ? props.device.curSoft : 'не известно'

    let waterTemp = Math.floor(Number(props.device!.params.curWaterTemp!.value)* 10) / 10

    let airTemp = 0
    const airSensor = SensorHelper.getSensorForRole(props.device.sensors, 'air1')
    if (airSensor !== null) {
        airTemp = Math.floor(Number(airSensor.value1) * 10) / 10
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
                            title="Комфортный теплый пол:"
                            titleStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('manualOff')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {manualOff ? 'Да' : 'Нет'}
                             </Button>
                        ) }}
                        />
                        {/*<List.Item*/}
                        {/*   title="Уведомлять о низкой"*/}
                        {/*  description="комнатной температуре:"*/}
                        {/*    titleStyle={cardStyles.bodyText}*/}
                        {/*   descriptionStyle={cardStyles.bodyText}*/}
                        {/*    right={() => { return (*/}
                        {/*        <Button*/}
                        {/*            mode="outlined"*/}
                        {/*            onPress={() => openModal('tempNoty')}*/}
                        {/*            textColor={cardStyles.button.color}*/}
                        {/*            style={cardStyles.button}*/}

                        {/*        >*/}
                        {/*            {tempNoty ? 'Да' : 'Нет'}*/}
                        {/*        </Button>*/}
                        {/*    ) }}*/}
                        {/*/>*/}
                        {currentSensor === "water" && <List.Item
                            title="Контролируемая"
                            description="t°C(вода):"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('curControlTemp2')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {curControlTemp2} °C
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
                                    onPress={() => openModal('curControlTemp')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {curControlTemp} °C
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
                            title="Минимальная"
                            description="t°C:"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('minWater')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {minWater} °C
                                </Button>
                            )}}
                        />
                        <List.Item
                            title="Максимальная"
                            description="t°C:"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('maxWater')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {maxWater} °C
                                </Button>
                            )}}
                        />
                        {enableHotWater && <List.Item
                            title="Контролируемая"
                            description="t°C(ГВС):"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('curControlDHW')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {curControlDHW} °C
                                </Button>
                            )}}
                        />}
                        <List.Item
                            title="Отопление включено:"
                            titleStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('enableCentralHeating')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {enableCentralHeating ? 'Да' : 'Нет'}
                                </Button>
                            ) }}
                        />
                        <List.Item
                            title="ГВС включено:"
                            titleStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('enableHotWater')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {enableHotWater ? 'Да' : 'Нет'}
                                </Button>
                            ) }}
                        />
                        <List.Item
                            title="Использовать"
                            description="суточное расписание:"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Button
                                    mode="outlined"
                                    onPress={() => openModal('useSchedule')}
                                    textColor={cardStyles.button.color}
                                    style={cardStyles.button}
                                >
                                    {useSchedule ? 'Да' : 'Нет'}
                                </Button>
                            )}}
                        />

                        <List.Subheader style={cardStyles.subHead}>Текущее состояние</List.Subheader>
                        <List.Item
                            title="Температура воздуха:"
                            titleStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Text variant="bodyLarge" style={cardStyles.bodyText}>{airTemp} °C</Text>
                            ) }}
                        />
                        <List.Item
                            title="Температура"
                            description="теплоносителя:"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Text variant="bodyLarge" style={cardStyles.bodyText}>{waterTemp} °C</Text>
                            ) }}
                        />
                        {errors > 0 && <List.Item
                            title="Ошибка"
                            description="котла:"
                            titleStyle={cardStyles.bodyText}
                            descriptionStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Text variant="bodyLarge" style={cardStyles.bodyText}>E{errors}</Text>
                            ) }}
                        />}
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
                        },
                        {
                            icon: 'calendar',
                            label: 'Суточное расписание',
                            color: colors.successText,
                            labelTextColor: colors.successText,
                            onPress: () => props.onSelectSchedule(),
                        }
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
                    values={ytrSensorTypes}
                    onSave={(sensor: "air" | "water") => {saveStringControlParam('currentSensor', sensor)}}
                />
                <BoolControlParamModal
                    title={"Комфортный теплый пол"}
                    value={manualOff}
                    visible={openedModal === 'manualOff'}
                    onDismiss={hideModal}
                    onSave={(value: boolean) => {saveBoolControlParam('manualOff', value)}}
                />
                <BoolControlParamModal
                    title={"Отопление включено"}
                    value={enableCentralHeating}
                    visible={openedModal === 'enableCentralHeating'}
                    onDismiss={hideModal}
                    onSave={(value: boolean) => {saveBoolControlParam('enableCentralHeating', value)}}
                />
                <BoolControlParamModal
                    title={"ГВС включено"}
                    value={enableHotWater}
                    visible={openedModal === 'enableHotWater'}
                    onDismiss={hideModal}
                    onSave={(value: boolean) => {saveBoolControlParam('enableHotWater', value)}}
                />
                {/*<BoolControlParamModal*/}
                 {/*   title={"Уведомлять о низкой комнатной температуре"}*/}
                 {/*   value={tempNoty}*/}
                 {/*   visible={openedModal === 'tempNoty'}*/}
                  {/*  onDismiss={hideModal}*/}
                  {/*  onSave={(value: boolean) => {saveBoolControlParam('tempNoty', value)}}*/}
                {/*/>*/}
                <BoolControlParamModal
                    title={"Использовать суточное расписание"}
                    value={useSchedule}
                    visible={openedModal === 'useSchedule'}
                    onDismiss={hideModal}
                    onSave={(value: boolean) => {saveUseSchedule(value)}}
                />
                <NumberControlParamModal
                    title={"Контролируемая температура(воздух)"}
                    value={curControlTemp}
                    max={40}
                    min={5}
                    step={0.5}
                    valueType={"float"}
                    visible={openedModal === 'curControlTemp'}
                    onDismiss={hideModal}
                    onSave={(value: number) => {saveNumberControlParam('curControlTemp', value)}}
                />
                <NumberControlParamModal
                    title={"Контролируемая температура(теплоноситель)"}
                    value={curControlTemp2}
                    max={80}
                    min={40}
                    step={0.5}
                    valueType={"float"}
                    visible={openedModal === 'curControlTemp2'}
                    onDismiss={hideModal}
                    onSave={(value: number) => {saveNumberControlParam('curControlTemp2', value)}}
                />
                <NumberControlParamModal
                    title={"Гистерезис"}
                    value={hysteresis}
                    max={9}
                    min={0.2}
                    step={0.1}
                    valueType={"float"}
                    visible={openedModal === 'hysteresis'}
                    onDismiss={hideModal}
                    onSave={(value: number) => {saveNumberControlParam('hysteresis', value)}}
                />
                <NumberControlParamModal
                    title={"Минимальная температура"}
                    value={minWater}
                    max={45}
                    min={20}
                    step={1.0}
                    valueType={"float"}
                    visible={openedModal === 'minWater'}
                    onDismiss={hideModal}
                    onSave={(value: number) => {saveNumberControlParam('minWater', value)}}
                />
                <NumberControlParamModal
                    title={"Максимальная температура"}
                    value={maxWater}
                    max={85}
                    min={45}
                    step={1.0}
                    valueType={"float"}
                    visible={openedModal === 'maxWater'}
                    onDismiss={hideModal}
                    onSave={(value: number) => {saveNumberControlParam('maxWater', value)}}
                />
                <NumberControlParamModal
                    title={"Контролируемая температура(ГВС)"}
                    value={curControlDHW}
                    max={60}
                    min={35}
                    step={1.0}
                    valueType={"float"}
                    visible={openedModal === 'curControlDHW'}
                    onDismiss={hideModal}
                    onSave={(value: number) => {saveNumberControlParam('curControlDHW', value)}}
                />
                {/*<HourMinuteControlParamModal*/}
                {/*   title={"Гистерезис"}*/}
                {/*    value={hysteresis}*/}
                {/*    max={270}*/}
                {/*    min={0}*/}
                {/*    step={30}*/}
                {/*    visible={openedModal === 'hysteresis'}*/}
                 {/*   onDismiss={hideModal}*/}
                 {/*   onSave={(value: number) => {saveNumberControlParam('hysteresis', value)}}*/}
                {/*/>*/}
            </Portal>
        </>
    )
}
