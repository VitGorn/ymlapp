import { useContext, useEffect, useState } from 'react'
import { ScrollView, View } from 'react-native'
import {
    Button, Card, Modal,
    Portal,
    Text, TextInput, useTheme,
} from 'react-native-paper'

//yml-c components
import DeviceSchedule from '@/components/modules/Device/DeviceSchedule'
import DeviceTopBar from '@/components/modules/Device/DeviceTopBar'
import { IAppTheme } from '@/components/theme'
import {
    IApiBadResponse,
    IApiClientDeviceResponse,
    IApiGoodResponse,
    IAttachedDevice,
    IClientDevice,
    TCbGoToInstallSoft,
    TCbVoid,
} from '@/components/types'

//devices
import { YmlAppContext } from '@/components/context/YmlAppContext'
import DeviceCharts from '@/components/modules/Device/DeviceCharts'
import Sten3 from '@/components/modules/Device/Sten3'
import Sten3Heater from '@/components/modules/Device/Sten3Heater'
import YmlOt from '@/components/modules/Device/YmlOt'
import YmlTr from '@/components/modules/Device/YmlTr'
import YmlTrC from '@/components/modules/Device/YmlTrC'
import YmlUh from '@/components/modules/Device/YmlUh'

interface IProps {
    savedDevice:  IAttachedDevice
    onBack: TCbVoid
    onOpenWiFiSettings: TCbVoid
    onOpenInstallSoft: TCbGoToInstallSoft
    isFocused: boolean
}

export default function DeviceWrapper(props: IProps)  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles, colors} = useTheme<IAppTheme>()

    const [openedModal, setOpenedModal] = useState<string>('')
    const [editedDeviceName, setEditedDeviceName] = useState<string>('')
    const [inLoadDevice, setInLoadDevice] = useState<boolean>(false)
    const [loadedDevice, setLoadedDevice] = useState<IClientDevice | null>(null)
    const [nextSoftVersion, setNextSoftVersion] = useState<string | null>(null)
    const [openChart, setOpenChart] = useState<boolean>(false)
    const [openSchedule, setOpenSchedule] = useState<boolean>(false)
    const deviceFocused = props.isFocused && !openChart && !openSchedule

    /**
     * Получение типа устройства: из savedDevice.type (локальное хранилище) или
     * fallback на loadedDevice.deviceCode (сервер).
     */
    const getDeviceType = (): string => {
        if (props.savedDevice.type) {
            return props.savedDevice.type
        }
        if (loadedDevice?.deviceCode) {
            return loadedDevice.deviceCode
        }
        return ''
    }

    const onBack = () => {
        if (openChart) {
            setOpenChart(false)
        } else if (openSchedule) {
            setOpenSchedule(false)
        } else {
            props.onBack()
        }
    }

    const onSelectSchedule = () => {
        setOpenSchedule(true)
    }

    const onSelectCharts = () => {
        setOpenChart(true)
    }

    const loadDevice = () => {
        setInLoadDevice(true)
        ctx.webApi.loadClientDevice(props.savedDevice.myId, props.savedDevice.GUID)
            .then((response: IApiClientDeviceResponse | IApiBadResponse) => {
            setInLoadDevice(false)

            if (response.ok === 0) {
                ctx.toaster.send(
                    'danger',
                    'Ошибка при загрузке устройства',
                    response.error
                        ? response.error
                        : 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
                )
                setLoadedDevice(null)
                return
            }

            setLoadedDevice(response.device)

            // Если тип не сохранён локально, но пришёл с сервера — сохраняем
            if (!props.savedDevice.type && response.device.deviceCode) {
                const newDevices = {...ctx.devices}
                newDevices[props.savedDevice.myId] = {
                    ...props.savedDevice,
                    type: response.device.deviceCode
                }
                ctx.devices = newDevices
                ctx.localStorage.saveDevices(newDevices)
            }
        })
    }

    const hideModal = () => {
        setOpenedModal('')
    }

    const saveNewName = () => {
        hideModal()

        if (!editedDeviceName) {
            ctx.toaster.send(
                'danger',
                'Ошибка при сохранении имени',
                'Имя не указано или не изменено',
            )
            return
        }

        ctx.webApi.saveDeviceName(props.savedDevice.myId, props.savedDevice.GUID, editedDeviceName)
        .then(afterSaveControlParam)
    }

    const afterSaveControlParam = (response: IApiGoodResponse | IApiBadResponse) => {
        if (response.ok === 0) {
            ctx.toaster.send(
                'danger',
                'Ошибка при сохранении параметра',
                response.error
                    ? response.error
                    : 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            )
            return
        }

        ctx.toaster.send(
            'success',
            'Сохранение завершено',
            'Обновляем устройство'
        )
        loadDevice()
    }

    const onEditName = () => {
        setOpenedModal('deviceName')
    }

    const onNeedUpdateDevice = () => {
        loadDevice()
    }

    const renderDeviceSoftUpdate = () => {
        if (nextSoftVersion === null) {
            return
        }

        if (openChart || openSchedule) {
            return
        }

        return (
            <Card style={YmlStyles.card.success.body} mode="contained">
                <Card.Title
                    title="Доступно обновление прошивки"
                    style={YmlStyles.card.success.title}
                    titleStyle={YmlStyles.card.success.titleText}
                />
                <Card.Content style={{paddingTop: 20}}>
                    <Button
                        mode='contained'
                        icon="arrow-right-bold-circle"
                        onPress={() => props.onOpenInstallSoft(nextSoftVersion!)}
                        style={YmlStyles.successBtn}
                        textColor={YmlStyles.successBtn.color}
                    >
                        Перейти к установке версии {nextSoftVersion}
                    </Button>
                </Card.Content>
            </Card>
        )
    }

    const renderChart = () => {
        if (!openChart) {
            return
        }
        const deviceType = getDeviceType()
        switch (deviceType) {
            case 'yml-tr':
            case 'yml-tr-c':
            case 'yml-ot':
            case 'yml-uh':
            case 'STEN3Heater':
            case 'STEN3':
                return (
                    <DeviceCharts
                        id={props.savedDevice.myId}
                        guid={props.savedDevice.GUID}
                        device={loadedDevice}
                    />
                )
            default:
                return
        }
    }

    const renderDevice = () => {
        if (openChart || openSchedule) {
            return
        }
        const deviceType = getDeviceType()
        switch (deviceType) {
            case 'yml-tr':
                return (
                    <YmlTr
                        id={props.savedDevice.myId}
                        guid={props.savedDevice.GUID}
                        device={loadedDevice}
                        inLoadDevice={inLoadDevice}
                        onNeedUpdateDevice={onNeedUpdateDevice}
                        onSelectSchedule={onSelectSchedule}
                        onSelectCharts={onSelectCharts}
                        isFocused={deviceFocused}
                    />
                )
            case 'yml-tr-c':
                return (
                    <YmlTrC
                        id={props.savedDevice.myId}
                        guid={props.savedDevice.GUID}
                        device={loadedDevice}
                        inLoadDevice={inLoadDevice}
                        onNeedUpdateDevice={onNeedUpdateDevice}
                        onSelectSchedule={onSelectSchedule}
                        onSelectCharts={onSelectCharts}
                        isFocused={deviceFocused}
                    />
                )
            case 'yml-ot':
                return (
                    <YmlOt
                        id={props.savedDevice.myId}
                        guid={props.savedDevice.GUID}
                        device={loadedDevice}
                        inLoadDevice={inLoadDevice}
                        onNeedUpdateDevice={onNeedUpdateDevice}
                        onSelectSchedule={onSelectSchedule}
                        onSelectCharts={onSelectCharts}
                        isFocused={deviceFocused}
                    />
                )
            case 'yml-uh':
                return (
                    <YmlUh
                        id={props.savedDevice.myId}
                        guid={props.savedDevice.GUID}
                        device={loadedDevice}
                        inLoadDevice={inLoadDevice}
                        onNeedUpdateDevice={onNeedUpdateDevice}
                        onSelectSchedule={onSelectSchedule}
                        onSelectCharts={onSelectCharts}
                        isFocused={deviceFocused}
                    />
                )
            case 'STEN3':
                return (
                    <Sten3
                        id={props.savedDevice.myId}
                        guid={props.savedDevice.GUID}
                        device={loadedDevice}
                        inLoadDevice={inLoadDevice}
                        onNeedUpdateDevice={onNeedUpdateDevice}
                        onSelectSchedule={onSelectSchedule}
                        onSelectCharts={onSelectCharts}
                        isFocused={deviceFocused}
                    />
                )
            case 'STEN3Heater':
                return (
                    <Sten3Heater
                        id={props.savedDevice.myId}
                        guid={props.savedDevice.GUID}
                        device={loadedDevice}
                        inLoadDevice={inLoadDevice}
                        onNeedUpdateDevice={onNeedUpdateDevice}
                        onSelectCharts={onSelectCharts}
                        isFocused={deviceFocused}
                    />
                )
            default:
                return (<View><Text>Устройство {props.savedDevice.myId} не найдено</Text></View>)
        }
    }

    //TODO сделать отдельную компоненту
    const renderModalDeviceEdit = () => {
        const deviceName = loadedDevice ?
            loadedDevice.nameFromUser ? loadedDevice.nameFromUser : loadedDevice.nameFromDeviceType : "Загружаем..."

        return (
            <Modal visible={openedModal === 'deviceName'} onDismiss={hideModal} contentContainerStyle={YmlStyles.modalStyle}>
                <Text variant="titleMedium" style={{marginBottom: 15}}>Редактирование название устройства:</Text>

                <TextInput
                    mode="flat"
                    label="Название"
                    defaultValue={deviceName}
                    style={{marginBottom: 10}}
                    onChangeText={(name: string) => setEditedDeviceName(name)}
                />
                <Button
                    mode='contained'
                    icon="content-save-edit-outline"
                    onPress={() => {saveNewName()}}
                    style={[YmlStyles.successBtn, {marginBottom: 5}]}
                    textColor={YmlStyles.successBtn.color}
                    contentStyle={{justifyContent: 'flex-start'}}
                >
                    Сохранить
                </Button>
                <Button
                    mode='contained'
                    icon="cancel"
                    style={[YmlStyles.cancelBtn,{marginBottom:5}]}
                    textColor={YmlStyles.cancelBtn.color}
                    onPress={hideModal}
                    contentStyle={{justifyContent: 'flex-start'}}
                >
                    Отмена
                </Button>
            </Modal>
        )
    }

    useEffect(() => {
        loadDevice()
        const intervalId = setInterval(loadDevice, 15000)

        ctx.webApi.getNextSoftVersion(props.savedDevice.myId, props.savedDevice.GUID).then((version: string | null) => {
            setNextSoftVersion(version)
        })

        return () => {
            clearInterval(intervalId)
        }
    }, []);

    return (
        <View style={ { flex: 1 } }>
            <DeviceTopBar
                device={loadedDevice}
                onBack={onBack}
                onEditName={(openSchedule || openChart) ? undefined : onEditName}
                onEditWiFi={(openSchedule || openChart) ? undefined : props.onOpenWiFiSettings}
            />

            {openChart ? (
                // режим графиков — на всю оставшуюся высоту
                <View style={ { flex: 1 } }>
                    {renderChart()}
                </View>
            ) : (
                // обычный режим устройства
                <ScrollView
                    style={ { flex: 1, width: '100%', backgroundColor: colors.mainBackground } }
                >
                    {renderDeviceSoftUpdate()}
                    {renderDevice()}
                    {loadedDevice && openSchedule && (
                        <DeviceSchedule
                            id={props.savedDevice.myId}
                            guid={props.savedDevice.GUID}
                            defaultTemp={parseInt(loadedDevice.params.currentSensor.value === 'water'
                                ? loadedDevice.params.curControlTemp2
                                    ? loadedDevice.params.curControlTemp2.value
                                    : '40'
                                : loadedDevice.params.curControlTemp
                                    ? loadedDevice.params.curControlTemp.value
                                    : '24',
                            )}
                            isOn={loadedDevice.existSchedule}
                            min={5}
                            max={loadedDevice.params.currentSensor.value === 'water' ? 85 : 40}
                        />
                    )}
                </ScrollView>
            )}

            <Portal>{renderModalDeviceEdit()}</Portal>
        </View>
    )
}
