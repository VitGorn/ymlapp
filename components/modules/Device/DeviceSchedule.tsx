import React, { useContext, useEffect, useState } from 'react'
import {
    Button,
    Card,
    IconButton,
    Modal,
    Portal,
    Text,
    useTheme,
} from 'react-native-paper'
import { Dimensions, ScrollView, View } from 'react-native'

//yml-c components
import { IAppTheme } from '@/components/theme'
import {
    IApiBadResponse,
    IApiDeviceScheduleResponse,
    IApiGoodResponse,
    TDeviceSchedule,
    TScheduleSelectedItems,
    TSelectedScheduleItem,
} from '@/components/types'
import NumberControlParamModal from '@/components/modules/Device/blocks/NumberControlParamModal'
import ScheduleHelper from '@/components/services/ScheduleHelper'
import { YmlAppContext } from '@/components/context/YmlAppContext'

interface IProps {
    id: number,
    guid: string,
    defaultTemp: number,
    isOn: boolean,
    min: number,
    max: number,
}

const hourRowStyle = {display: 'flex', flexDirection: 'row', flexWrap: 'nowrap', justifyContent: 'space-evenly',
    alignContent: 'stretch', alignItems: 'stretch', marginLeft: 10, marginRight: 10} as const

const dayColStyle = {display: 'flex', flexDirection: 'column', flexWrap: 'nowrap', justifyContent: 'center',
    alignContent: 'stretch', alignItems: 'stretch', flexGrow: 1} as const
const scheduleHourStyle = {backgroundColor: '#ffe69c', padding: 6, margin: 1}
const scheduleHourTextStyle = {color: '#000000'}
const scheduleItemStyle = {backgroundColor: '#146c43', padding: 6, margin: 1}
const scheduleItemTextStyle = {color: '#ffffff', textAlign: 'center'} as const
const scheduleThStyle ={backgroundColor: '#44474EFF', padding: 6, margin: 1}
const scheduleThTextStyle = {color: '#ffffff', textAlign: 'center'} as const

const helper = new ScheduleHelper()

export default function А(props: IProps)  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles} = useTheme<IAppTheme>()

    const [deviceSchedule, setDeviceSchedule] = useState<null | TDeviceSchedule>(null)
    const [startSelectItem, setStartSelectItem] = useState<null | TSelectedScheduleItem>(null)
    const [selectedItems, setSelectedItems] = useState<TScheduleSelectedItems>({})
    const [openedModal, setOpenedModal] = useState<string>('')
    const step = (ctx.devices[props.id].type === 'yml-tr' || ctx.devices[props.id].type === 'yml-tr-c'
        || ctx.devices[props.id].type === 'yml-uh' || ctx.devices[props.id].type === 'yml-ot')?0.5:1
    const valueType = (ctx.devices[props.id].type === 'yml-tr' || ctx.devices[props.id].type === 'yml-tr-c'
        || ctx.devices[props.id].type === 'yml-uh' || ctx.devices[props.id].type === 'yml-ot')?'float':'int'

    const hideModal = () => {
        setOpenedModal('')
    }

    const openModal = (name: string) => {
        setOpenedModal(name)
    }

    const selectItems = (day: number, hour: number) => {
        if (startSelectItem === null) {
            return
        }

        setStartSelectItem(null)
        setSelectedItems((prevState: TScheduleSelectedItems) => {
            return helper.selectInterval(prevState, startSelectItem, {day, hour})
        })
    }

    const onItemTouch = (day: number, hour: number) => {
        if (startSelectItem !== null) {
            selectItems(day, hour)
            return
        }
        setStartSelectItem({day, hour})
    }

    const renderOneItem = (day: number, hour: number) => {
        if (!deviceSchedule) {
            return
        }

        let curBg
        if (startSelectItem !== null && startSelectItem.day === day && startSelectItem.hour === hour) {
            curBg = '#b02a37'
        } else if (selectedItems[day] && selectedItems[day][hour]) {
            curBg = '#0a58ca'
        } else {
            curBg = helper.selectColorForTemp(deviceSchedule[day][hour])
        }

        return (
            <View
                style={{...scheduleItemStyle, backgroundColor: curBg}}
                key={'schedule-item-' + day + '-' + hour}
                onTouchEnd={() => {
                    onItemTouch(day, hour)
                }}
            >
                <Text style={scheduleItemTextStyle}>{deviceSchedule[day][hour]}</Text>
            </View>
        )
    }

    const renderOneDay = (curDay: number) => {
        return (
            <View style={dayColStyle} key={'day-'+ curDay}>
                <View
                    style={scheduleThStyle}
                    key={'schedule-col-day-' + curDay}>
                    <Text style={scheduleThTextStyle}>
                        {ScheduleHelper.getDayName(curDay)}
                    </Text>
                </View>
                {helper.getHours().map((curHour: number) => {
                    return renderOneItem(curDay, curHour)
                })}
            </View>
        )
    }

    const renderOneHourSide = (curHour: number) => {
        return (
            <View
                style={scheduleHourStyle}
                key={'schedule-col-hour-side-' + curHour}>
                <Text style={scheduleHourTextStyle}>
                    {helper.padHour(curHour)}:00 - {helper.padHour(curHour + 1)}:00
                </Text>
            </View>
        )

    }

    const startFillSchedule = () => {
        let startSchedule = helper.getDefaultSchedule(props.defaultTemp)

        ctx.webApi.getDeviceSchedule(props.id, props.guid).then((response: IApiDeviceScheduleResponse | IApiBadResponse) => {
            if (response.ok === 1) {
                Object.keys(response.schedule).forEach((d: string) => {
                    Object.keys(response.schedule[parseInt(d)]).forEach((h: string) => {
                        startSchedule[parseInt(d)][parseInt(h)] = response.schedule[parseInt(d)][parseInt(h)]
                    })
                })
            }
            setDeviceSchedule(startSchedule)
        })
    }

    const setNewTempForSelectedItems = (temp: number) => {
        hideModal()

        if (deviceSchedule === null) {
            return
        }
        setDeviceSchedule((prevState: TDeviceSchedule | null) => {
            if (prevState === null) {
                prevState = {}
            }

            Object.keys(selectedItems).forEach((day: string) => {
                Object.keys(selectedItems[parseInt(day)]).forEach((hour: string) => {
                    prevState[parseInt(day)][parseInt(hour)] = temp
                })
            })
            return prevState
        })
        clearSelectedItems()
        setTimeout(saveScheduleToServer, 200)
    }

    const saveScheduleToServer = () => {
        if (deviceSchedule === null) {
            return
        }

        ctx.webApi.saveDeviceSchedule(props.id, props.guid, deviceSchedule).then(
            (response: IApiGoodResponse | IApiBadResponse) => {
                if (response.ok === 0) {
                    if (response.error) {
                        ctx.toaster.send('danger', response.error)
                    }
                    return
                }
                ctx.toaster.send('success', 'Изменения успешно сохранены')
            }
        )
    }

    const clearSelectedItems = () => {
        setSelectedItems({})
    }

    const renderIsOnMsg = (isOn: boolean) => {
        if (isOn) {
            return
        }

        return (
            <Card style={YmlStyles.card.warning.body} mode="contained">
                <Card.Title
                    title="Расписание не активно"
                    style={YmlStyles.card.warning.title}
                    titleStyle={YmlStyles.card.warning.titleText}
                />
                <Card.Content>
                    <Text variant={'bodyMedium'}>Обратите внимание, что пока вы не включите расписание
                        на странице устройства, оно не будет действовать</Text>
                </Card.Content>
            </Card>
        )
    }

    useEffect(startFillSchedule, [])

    if (!deviceSchedule) {
        return (
            <>
                <Card style={YmlStyles.card.info.body} mode="contained">
                    <Card.Title
                        title="Расписание еще не загружено"
                        style={YmlStyles.card.info.title}
                        titleStyle={YmlStyles.card.info.titleText}
                    />
                </Card>
            </>
        )
    }

    const disabledBtn = Object.keys(selectedItems).length === 0

    return (
        <>
            {renderIsOnMsg(props.isOn)}
            <View style={{display: 'flex', flexDirection: 'row', flexWrap: 'nowrap',
                alignItems: 'center', justifyContent: 'flex-start', margin: 10}}>
                <Button
                    mode='outlined'
                    disabled={disabledBtn}
                    onPress={clearSelectedItems}
                    // icon="tab-unselected"
                    style={{...YmlStyles.warningBtn, flexGrow: 1, marginRight: 5}}
                    textColor={YmlStyles.warningBtn.color}
                >
                    Очистить
                </Button>
                <Button
                    mode='outlined'
                    disabled={disabledBtn}
                    onPress={() => {openModal('setTemp')}}
                    // icon="content-save-all-outline"
                    style={{...YmlStyles.successBtn, flexGrow: 1, marginRight: 5}}
                    textColor={YmlStyles.successBtn.color}
                >
                    Установить °С
                </Button>
                <IconButton
                    onPress={() => {openModal('help')}}
                    icon="help-circle-outline"
                    style={{...YmlStyles.infoBtn, flexGrow: 1, backgroundColor: 'transparent'}}
                    size={20}
                    mode='contained'
                    iconColor={YmlStyles.infoBtn.color}
                 />
            </View>
            <ScrollView style={{width: "100%", height: Dimensions.get('window').height+150}}>
                <View style={hourRowStyle}>
                    <View style={dayColStyle}>
                        <View style={scheduleThStyle}>
                            <Text style={scheduleThTextStyle}> часы \ дни  </Text>
                        </View>
                        {helper.getHours().map(renderOneHourSide)}
                    </View>
                    {helper.getDays().map(renderOneDay)}
                </View>
            </ScrollView>
            <Portal>
                <NumberControlParamModal
                    title={"Установить температуру"}
                    value={props.defaultTemp}
                    max={props.max}
                    min={props.min}
                    visible={openedModal === 'setTemp'}
                    step={step}
                    valueType={valueType}
                    onDismiss={hideModal}
                    onSave={(value: number) => {setNewTempForSelectedItems(value)}}
                />
                <Modal
                    visible={openedModal === 'help'}
                    onDismiss={hideModal}
                    contentContainerStyle={YmlStyles.modalStyle}
                >
                    <Text variant='titleMedium'>Инструкция по редактированию расписания</Text>
                    <Text variant='bodyMedium'>1. Выберите нужные часы/дни(клетки расписания с температурой)</Text>
                    <Text variant='bodyMedium'>2. Нажмите установить, укажите необходимую температуру</Text>
                    <Text variant='bodyMedium'>3. Повторяйте пункты 1 и 2 пока не будет настроено все расписание</Text>

                    <Text variant='titleMedium' style={{marginTop: 10}}>Выбор клеток:</Text>
                    <Text variant='bodyMedium'>1. Тапните на любой клетке с температурой, она выделиться красным цветом</Text>
                    <Text variant='bodyMedium'>2. Тапните на другой клетке. Все клетки между ними по диагонали, или по прямой будут выделены синим</Text>
                    <Text variant='bodyMedium'>3. Можете повторить пункты 1 и 2 чтобы выбрать все часы,
                        в которые вы хотите установить новую температуру</Text>
                    <Text variant='bodyMedium'>4. После пункта 2 активируются кнопки Очистить и Установить.
                        Очистить - удаляет выбор часов. Установить - открывает форму настройки температуры</Text>
                    <Text variant='bodyMedium'>5. Если вы хотите отредактировать только одну клетку расписания, тапните по ней два раза</Text>
                    <Button
                        mode='contained'
                        style={[YmlStyles.successBtn,{marginBottom:5, marginTop: 10}]}
                        textColor={YmlStyles.successBtn.color}
                        onPress={hideModal}
                        contentStyle={{justifyContent: 'flex-start'}}
                    >
                        Хорошо, приступим
                    </Button>
                </Modal>
            </Portal>
        </>
    )
}
