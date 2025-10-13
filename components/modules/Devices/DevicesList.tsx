import React, { useContext, useEffect, useState } from 'react'
import {
    Card,
    useTheme
} from 'react-native-paper';
import {ScrollView} from 'react-native';

//yml-c components
import { IAppTheme } from '@/components/theme'
import {
    IApiBadResponse,
    IApiClientDevicesResponse,
    IClientDevice,
    TCbSelectDevice, TCbStartCreateDevice,
    TDevicesList,
} from '@/components/types'
import CreateNewDevice from '@/components/modules/Devices/CreateNewDevice'
import AccountSettings from '@/components/modules/Devices/AccountSettings'

//devices
import YmlTrBlock from '@/components/modules/Devices/YmlTrBlock'
import Sten3Block from '@/components/modules/Devices/Sten3Block'
import Sten3HeaterBlock from '@/components/modules/Devices/Sten3HeaterBlock'
import { YmlAppContext } from '@/components/context/YmlAppContext'

interface IProps {
    savedDevices: TDevicesList,
    onSelectDevice: TCbSelectDevice,
    onStartCreateDevice: TCbStartCreateDevice,
}

export default function DevicesList(props: IProps)  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles} = useTheme<IAppTheme>()

    let [inLoadDevices, setInLoadDevices] = useState<boolean>(true)
    let [loadedDevices, setLoadedDevices] = useState<IClientDevice[]>([])

    useEffect(() => {
        if (!ctx.webApi.isLogIn()) {
            setInLoadDevices(false)
            return
        }

        setInLoadDevices(true)
        ctx.webApi.loadClientDevices().then((data: IApiClientDevicesResponse|IApiBadResponse) => {
            if (data.ok === 0) {
                ctx.toaster.send(
                    'danger',
                    'Ошибка при получении списка устройств',
                    data.error ? data.error : 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку'
                )
                return
            }

            setLoadedDevices(data.devices)
            setInLoadDevices(false)
        } )

    }, []);


    const selectOneDevice: TCbSelectDevice = (deviceId: number, type: string): void => {
        props.onSelectDevice(deviceId, type)
    }

    const createNewDeviceByType = (type: string) => {
        props.onStartCreateDevice(type)
    }

    const showOneDeviceBlock = (item: IClientDevice, key: number) => {
        const savedDevice = (props.savedDevices && props.savedDevices[item.id]) ?
            props.savedDevices[item.id] : null
        switch (item.deviceCode) {
            case 'yml-tr':
                return (
                    <YmlTrBlock
                        savedDevice={savedDevice}
                        device={item}
                        onSelectDevice={selectOneDevice}
                        key={'device-list-' + key}
                    />
                )
            case 'STEN3':
                return (
                    <Sten3Block
                        savedDevice={savedDevice}
                        device={item}
                        onSelectDevice={selectOneDevice}
                        key={'device-list-' + key}
                    />
                )
            case 'STEN3Heater':
                return (
                    <Sten3HeaterBlock
                        savedDevice={savedDevice}
                        device={item}
                        onSelectDevice={selectOneDevice}
                        key={'device-list-' + key}
                    />
                )
            case 'yml-ot':
            case 'pwt-sf':
            case 'pwt-swf':
            default:
                //TODO может писать что устройство не поддерживается этим приложением?
                return null
        }
    }

    if (inLoadDevices) {
        return (
            <Card style={YmlStyles.infoCard} mode="contained">
                <Card.Title
                    title="Идет загрузка списка устройств..."
                    titleStyle={YmlStyles.infoCardTitle}
                />
            </Card>
        )
    }

    return (
        <ScrollView>
            {loadedDevices.map(showOneDeviceBlock)}
            <CreateNewDevice
                onSelectType={createNewDeviceByType}
            />
            <AccountSettings />
        </ScrollView>
    )
}
