import { useContext, useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import {
    Card,
    useTheme
} from 'react-native-paper';

//yml-c components
import AccountSettings from '@/components/modules/Devices/AccountSettings';
import CreateNewDevice from '@/components/modules/Devices/CreateNewDevice';
import { IAppTheme } from '@/components/theme';
import {
    IApiBadResponse,
    IApiClientDevicesResponse,
    IClientDevice,
} from '@/components/types';

//devices
import { SETTINGS_MODE_ACTION_ADD_DEVICE } from '@/components/consts';
import { YmlAppContext } from '@/components/context/YmlAppContext';
import Sten3Block from '@/components/modules/Devices/Sten3Block';
import Sten3HeaterBlock from '@/components/modules/Devices/Sten3HeaterBlock';
import YmlOtBlock from '@/components/modules/Devices/YmlOtBlock';
import YmlTrBlock from '@/components/modules/Devices/YmlTrBlock';
import YmlTrCBlock from '@/components/modules/Devices/YmlTrCBlock';
import YmlUhBlock from '@/components/modules/Devices/YmlUhBlock';
import { useRouter } from 'expo-router';

export default function DevicesList()  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles, colors} = useTheme<IAppTheme>()
    const router = useRouter()

    let [inLoadDevices, setInLoadDevices] = useState<boolean>(true)
    let [loadedDevices, setLoadedDevices] = useState<IClientDevice[]>([])

    useEffect(() => {
        if (!ctx.webApi.isLogIn()) {
            setInLoadDevices(false)
            return
        }

        let intervalId: number;

        const fetchData = () => {
        setInLoadDevices(true)
        ctx.webApi.loadClientDevices().then((response: IApiClientDevicesResponse|IApiBadResponse) => {
            if (response.ok === 0) {
                ctx.toaster.send(
                    'danger',
                    'Ошибка при получении списка устройств',
                    response.error ? response.error : 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку'
                )
                return
            }

            setLoadedDevices(response.devices)
            setInLoadDevices(false)
        } )
        };

        // Выполняем первый запрос сразу
        fetchData();

        // Устанавливаем интервал для повторных запросов каждые 45 секунд
        intervalId = setInterval(fetchData, 45000);

        // Очищаем интервал при размонтировании компонента
        return () => {
            clearInterval(intervalId);
        };
    }, []);

    const selectOneDevice = (deviceId: number, deviceType: string) => {
        console.log('selectOneDevice', deviceId, deviceType)

        if (ctx.devices[deviceId]) {
            return router.navigate({
                pathname: '/device/[id]',
                params: { id: deviceId, type: deviceType}
            })
        }

        return router.navigate({
            pathname: '/settings/[action]/[id]/edit',
            params: {
                id: deviceId,
                action: SETTINGS_MODE_ACTION_ADD_DEVICE,
                type: deviceType,
                version: ''
            }
        })
    }

    /**
     * Переход к добавлению нового устройства.
     * Тип не передаётся — определяется автоматически после привязки из данных сервера.
     */
    const startAddDevice = () => {
        console.log('startAddDevice — без типа, определим после привязки')
        return router.navigate({
            pathname: '/settings/[action]/[id]/edit',
            params: {
                id: 0,
                action: SETTINGS_MODE_ACTION_ADD_DEVICE,
                type: '',
                version: ''
            }
        })
    }

    const showOneDeviceBlock = (item: IClientDevice, key: number) => {
        const savedDevice = ctx.devices[item.id] ? ctx.devices[item.id] : null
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
            case 'yml-tr-c':
                return (
                    <YmlTrCBlock
                        savedDevice={savedDevice}
                        device={item}
                        onSelectDevice={selectOneDevice}
                        key={'device-list-' + key}
                    />
                )
            case 'yml-ot':
                return (
                    <YmlOtBlock
                        savedDevice={savedDevice}
                        device={item}
                        onSelectDevice={selectOneDevice}
                        key={'device-list-' + key}
                    />
                )
            case 'yml-uh':
                return (
                    <YmlUhBlock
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
            // Исправлено: убран дублирующийся case 'yml-ot'
            case 'pwt-sf':
            case 'pwt-swf':
            default:
                //TODO может писать что устройство не поддерживается этим приложением?
                return null
        }
    }

    if (inLoadDevices) {
        return (
            <Card style={YmlStyles.card.info.body} mode="contained">
                <Card.Title
                    title="Идет загрузка списка устройств..."
                    style={YmlStyles.card.info.title}
                    titleStyle={YmlStyles.card.info.titleText}
                />
            </Card>
        )
    }

    return (
        <ScrollView style={{backgroundColor:colors.mainBackground}}>
            {loadedDevices.map(showOneDeviceBlock)}
            <CreateNewDevice
                onAddDevice={startAddDevice}
            />
            <AccountSettings />
        </ScrollView>
    )
}
