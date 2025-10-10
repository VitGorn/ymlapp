import React, { useContext, useEffect, useState } from 'react'
import { Card, Text, useTheme } from 'react-native-paper'

//yml-c
import { IAppTheme } from '@/components/theme'
import {
    SETTINGS_MODE_ACTION_ADD_DEVICE,
    SETTINGS_MODE_ACTION_INSTALL_SOFT,
    SETTINGS_MODE_ACTION_SET_WIFI,
} from '@/components/consts'
import {
    IAttachedDevice,
    TCbOnDeviceAuth,
    TCbVoid,
    TCbWiFiSave,
    TWifiNetsList,
} from '@/components/types'
import NeedEnterToSettings from '@/components/modules/SettingsMode/NeedEnterToSettings'
import BleWifiForm from '@/components/modules/SettingsMode/BleWifiForm'
import DevicesTopBar from '@/components/modules/Devices/DevicesTopBar'
import UpdateSoftPage from '@/components/modules/SettingsMode/UpdateSoftPage'
import {
    YC_BLE_EVENT_CHANGE_AUTH,
    YC_BLE_EVENT_CHANGE_CONNECTED,
    YC_BLE_EVENT_CHANGE_STATE,
    YC_BLE_EVENT_END_SCAN,
    YC_BLE_EVENT_ERROR,
    YC_BLE_EVENT_FIND_DEVICE,
    YcBleDataChangeAuth,
    YcBleDataChangeConnected,
    YcBleDataChangeState, YcBleDataError,
} from '@/components/services/bluetooth/YcBleEventEmitter'
import BlueTooth from '@/components/services/bluetooth/BlueTooth';
import { YmlAppContext } from '@/components/context/YmlAppContext'

interface IProps {
    action: string
    deviceId: number | null,
    deviceType: string,
    nextVersion: string | null,
    attachedDevice: IAttachedDevice | null,
    wifiNets: TWifiNetsList,
    onCloseSettings: TCbVoid,
    onSaveWifi: TCbWiFiSave,
    onAuth: TCbOnDeviceAuth,
    onReturnToDevices: TCbVoid,
}

const bleClient = new BlueTooth()

export default function SettingsMode(props: IProps)  {

    const ctx = useContext(YmlAppContext)!
    const {YmlStyles} = useTheme<IAppTheme>()

    let [isScanning, setIsScanning] = useState<boolean>(false)
    let [isConnected, setIsConnected] = useState<boolean>(false)
    let [isInAuth, setIsInAuth] = useState<boolean>(() => {return bleClient.getCurrentBleAuth()})
    let [oldWifiSsid, setOldWifiSsid] = useState<string>('')
    let [currentBleState, setCurrentBleState] = useState<string>(() => bleClient.getCurrentBleState())
    let [tmpDevice, setTmpDevice] = useState<IAttachedDevice | null>(props.attachedDevice)
    let [installIsStart, setInstallIsStart] = useState<boolean>(false)

    const onStartInstall = () => {
        setInstallIsStart(true)
    }

    const onEndInstall = (_result: boolean) => {
        if (_result) {
            props.onReturnToDevices()
        }
    }

    const onBleChangeConnected = (data: YcBleDataChangeConnected) => {
        if (data.connected) {
            ctx.toaster.send(
                'success',
                'Устройство подключено',
                'Загружаем данные...',
            )
        }
        setIsConnected(data.connected)
    }

    const onBleDeviceAuth = (data: YcBleDataChangeAuth) => {
        setIsInAuth(false)

        if (props.action === SETTINGS_MODE_ACTION_ADD_DEVICE && props.deviceId !== null) {
            if (props.deviceId !== data.id) {
                ctx.toaster.send(
                    'danger',
                    'Вы подключились не к тому устройству',
                    'Убедитесь что настройки открыты в нужном устройстве',
                )
            } else if (props.onAuth) {
                props.onAuth(data.id, data.guid, props.deviceType)
            }
            closeSettings()
        }
        if (props.action === SETTINGS_MODE_ACTION_ADD_DEVICE && props.deviceId === null) {
            //нельзя слать props.onAuth(id, guid) наверх иначе закроется SettingsMode
            //вывести форму wifi, это в рендере заготовлено
            setTmpDevice({
                myId: data.id,
                GUID: data.guid,
                type: props.deviceType,
            })
            setOldWifiSsid(data.ssid)
        }
    }

    const onStartScan = () => {
        if (isScanning) {
            return
        }

        setIsScanning(true)
        bleClient.startScan()
    }

    const closeSettings = () => {
        bleClient.disconnect().then(() => {
            props.onCloseSettings()
        })
    }

    const onSetWifiForNewDevice = (ssid: string, pass: string) => {
        bleClient.sender.writeNewWifiSettings(ssid, pass).then(() => {
            ctx.toaster.send('success', 'Сохранение wifi', 'Настройки переданы в устройство')
            props.onSaveWifi(ssid, pass)
            if (tmpDevice !== null) {
                props.onAuth(tmpDevice.myId, tmpDevice.GUID, props.deviceType)
            }
        })
    }

    const onCancelWifiForNewDevice = () => {
        ctx.toaster.send('success', 'Отмена', 'Выйдите из режима настроек в устройстве')
        if (tmpDevice !== null) {
            props.onAuth(tmpDevice.myId, tmpDevice.GUID, props.deviceType)
        }
    }

    const onSetWifiForOldDevice = (ssid: string, pass: string) => {
        bleClient.sender.writeNewWifiSettings(ssid, pass).then(() => {
            ctx.toaster.send('success', 'Сохранение wifi', 'Настройки переданы в устройство')
            props.onSaveWifi(ssid, pass)
        })
    }

    const onCancelWifiForOldDevice = () => {
        ctx.toaster.send('success', 'Отмена', 'Выйдите из режима настроек в устройстве')
        closeSettings()
    }

    useEffect(
        () => {
            let deviceName = 'YML_CONTROL'
            console.log(props.deviceType)
            if (props.deviceType === 'yml-tr') {
                deviceName = 'YML-TR'
            } else if (props.deviceType === 'STEN3') {
                deviceName = 'STEN-BT'
            } else if (props.deviceType === 'STEN3Heater') {
                deviceName = 'H-BT'            }
            console.log(deviceName)
            console.log(props.deviceId)
            //TODO вроде как не нужно?:
            //bleClient.setDeviceOptions(deviceName, props.deviceId)
            bleClient.emitter.addListener(YC_BLE_EVENT_CHANGE_STATE, (data: YcBleDataChangeState) => {
                setCurrentBleState(data.state)
            })
            bleClient.emitter.addListener(YC_BLE_EVENT_CHANGE_CONNECTED, onBleChangeConnected)
            bleClient.emitter.addListener(YC_BLE_EVENT_FIND_DEVICE,  () => {
                ctx.toaster.send(
                    'success',
                    'Устройство найдено',
                    'Устанавливаем соединение',
                )
                setIsInAuth(true)
            })
            bleClient.emitter.addListener(YC_BLE_EVENT_END_SCAN,  () => {
                setIsScanning(false)
            })
            bleClient.emitter.addListener(YC_BLE_EVENT_CHANGE_AUTH, onBleDeviceAuth)
            bleClient.emitter.addListener(YC_BLE_EVENT_ERROR,  (data: YcBleDataError) => {
                ctx.toaster.send('danger', data.title, data.error)
            })

            return () => {
                bleClient.emitter.clearAllListeners()
            }
        }, [props.deviceType, props.deviceId]
    )

    const renderBody = () => {
        if (!isConnected) {
            return (
                <>
                    <NeedEnterToSettings
                        onStartScan={onStartScan}
                        isScanning={isScanning}
                        isInAuth={isInAuth}
                        bleState={currentBleState}
                        action={props.action}
                    />
                    {installIsStart && <Card style={YmlStyles.warningCard} mode="contained">
                        <Card.Title
                            title="Установка не завершена"
                            titleStyle={YmlStyles.warningCardTitle}
                        />
                        <Card.Content>
                            <Text variant="bodyMedium" style={YmlStyles.warningCardText}>
                                Похоже, в процессе установки произошел разрыв соединения с устройством. Перед повторной
                                попыткой перезагрузите, пожалуйста, устройство.
                            </Text>
                        </Card.Content>
                    </Card>}
                </>
            )
        }

        switch (props.action) {
            case SETTINGS_MODE_ACTION_ADD_DEVICE:
                if (props.deviceId) {
                    return // только прикрепляем и открываем страницу
                }
                return (<BleWifiForm
                    isNewDevice={true}
                    wifiNets={props.wifiNets}
                    onChangeWifiSettings={onSetWifiForNewDevice}
                    onCancelWifiSettings={onCancelWifiForNewDevice}
                    oldSsid={oldWifiSsid}
                />)
            case SETTINGS_MODE_ACTION_SET_WIFI:
                return (<BleWifiForm
                    isNewDevice={false}
                    wifiNets={props.wifiNets}
                    onChangeWifiSettings={onSetWifiForOldDevice}
                    onCancelWifiSettings={onCancelWifiForOldDevice}
                    oldSsid={oldWifiSsid}
                />)
            case SETTINGS_MODE_ACTION_INSTALL_SOFT:
                if (tmpDevice === null || props.nextVersion === null) {
                    return
                }
                return (
                    <UpdateSoftPage
                        device={tmpDevice}
                        nextVersion={props.nextVersion}
                        bleEmitter={bleClient.emitter}
                        bleSender={bleClient.sender}
                        onReturnToDevices={props.onReturnToDevices}
                        onStartInstall={onStartInstall}
                        onEndInstall={onEndInstall}
                    />
                )
            default:
                return (
                    <Text>неизвестный тип настройки</Text>
                )
        }
    }

    let actionName = ''
    if (props.action === SETTINGS_MODE_ACTION_ADD_DEVICE) {
        actionName = 'Добавление устройства'
    } else if (props.action === SETTINGS_MODE_ACTION_SET_WIFI) {
        actionName = 'Настройка WiFI'
    } else if (props.action === SETTINGS_MODE_ACTION_INSTALL_SOFT) {
        actionName = 'Установка обновления'
    }

    return (
        <>
            <DevicesTopBar
                title={actionName}
                onBack={closeSettings}
            />
            {renderBody()}
        </>
    )
}
